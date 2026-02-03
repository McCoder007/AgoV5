import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Get the API key from environment
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    // Parse the form data
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File | null;

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      );
    }

    // Validate file size (max 25MB for Whisper API)
    if (audioFile.size > 25 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Audio file too large (max 25MB)' },
        { status: 400 }
      );
    }

    // Step 1: Transcribe with Whisper API
    const whisperFormData = new FormData();
    whisperFormData.append('file', audioFile);
    whisperFormData.append('model', 'whisper-1');

    const whisperResponse = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
      body: whisperFormData,
    });

    if (!whisperResponse.ok) {
      const errorData = await whisperResponse.json().catch(() => ({}));
      console.error('Whisper API error:', errorData);
      return NextResponse.json(
        { error: 'Failed to transcribe audio' },
        { status: 500 }
      );
    }

    const whisperData = await whisperResponse.json();
    const transcript = whisperData.text;

    // Check for empty transcript
    if (!transcript || transcript.trim().length === 0) {
      return NextResponse.json(
        { error: 'No speech detected in audio' },
        { status: 400 }
      );
    }

    // Check minimum meaningful content (reject very short transcripts)
    const trimmedTranscript = transcript.trim();
    const words = trimmedTranscript.split(/\s+/).filter((w: string) => w.length > 0);
    if (trimmedTranscript.length < 15 || words.length < 3) {
      return NextResponse.json(
        { error: 'No speech detected in audio' },
        { status: 400 }
      );
    }

    // Check for common Whisper artifacts on silent/near-silent audio
    const whisperArtifacts = [
      // English sign-off hallucinations
      /^thank you\.?$/i,
      /^thanks\.?$/i,
      /^thanks for watching\.?$/i,
      /^thanks for listening\.?$/i,
      /^thanks for your attention\.?$/i,
      /^thank you for watching\.?$/i,
      /^thank you for listening\.?$/i,
      /^bye\.?$/i,
      /^goodbye\.?$/i,
      /^see you\.?$/i,
      /^see you (next time|later|soon)\.?$/i,
      /^take care\.?$/i,
      /^have a (great|good|nice) (day|one)\.?$/i,

      // Turkish hallucinations (very common with Whisper)
      /izlediğiniz için teşekkür/i,
      /teşekkür ederim/i,
      /teşekkürler/i,
      /hoşçakalın/i,
      /hoşça kalın/i,
      /görüşürüz/i,

      // Other common languages
      /^(你好|謝謝|再見)\.?$/,              // Chinese
      /^(안녕하세요|감사합니다)\.?$/,         // Korean
      /^(ありがとう|さようなら)\.?$/,        // Japanese
      /^(merci|bonjour|au revoir)\.?$/i,    // French
      /^(gracias|hola|adiós)\.?$/i,         // Spanish
      /^(danke|auf wiedersehen)\.?$/i,      // German

      // Music/video content hallucinations  
      /^♪.*♪?$/,                  // Music notes
      /^\[.*\]$/,                 // Bracketed descriptions like [Music]
      /^\(.*\)$/,                 // Parenthetical descriptions
      /^music$/i,
      /^applause$/i,
      /^silence$/i,

      // YouTube/video prompts
      /subscribe/i,
      /like (and|&) subscribe/i,
      /hit the bell/i,

      // Punctuation-only
      /^\.+$/,   // Just periods
      /^,+$/,    // Just commas
      /^!+$/,    // Just exclamation marks
      /^-+$/,    // Just dashes
      /^\.\.\.$/,  // Ellipsis
    ];

    if (whisperArtifacts.some(p => p.test(trimmedTranscript))) {
      return NextResponse.json(
        { error: 'No speech detected in audio' },
        { status: 400 }
      );
    }

    // Check for highly repetitive content (another hallucination pattern)
    const wordList = trimmedTranscript.toLowerCase().split(/\s+/);
    const uniqueWords = new Set(wordList);
    if (wordList.length >= 4 && uniqueWords.size <= 2) {
      return NextResponse.json(
        { error: 'No speech detected in audio' },
        { status: 400 }
      );
    }

    // Step 2: Summarize with GPT-4o mini
    const summaryResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You're helping someone capture what they just did. Turn their voice note into clear, friendly bullets that document the activity.

What to capture:
- What they completed or worked on
- Important details about how it went
- Specifics worth remembering (dates, names, numbers, observations)
- People or things involved

Keep it natural and brief:
- Use bullet points (•) - conversational but concise
- Each bullet should be 1 short line when possible
- Skip the filler, skip unnecessary details
- If it's just a quick update, 1-2 bullets is perfect
- Get to the point, but keep a friendly tone

Think: "quick text to a friend" not "detailed story"`
          },
          {
            role: 'user',
            content: `Summarize this voice note into bullet points:\n\n${transcript}`
          }
        ],
        temperature: 0.3,
        max_tokens: 500,
      }),
    });

    if (!summaryResponse.ok) {
      const errorData = await summaryResponse.json().catch(() => ({}));
      console.error('GPT API error:', errorData);
      return NextResponse.json(
        { error: 'Failed to summarize transcript' },
        { status: 500 }
      );
    }

    const summaryData = await summaryResponse.json();
    const bullets = summaryData.choices[0]?.message?.content || '';

    // Check if GPT response indicates no meaningful content
    const noContentPatterns = [
      /wasn't any content/i,
      /no content/i,
      /nothing to summarize/i,
      /empty voice note/i,
      /nothing specific/i,
      /didn't capture/i,
      /no speech detected/i
    ];

    if (noContentPatterns.some(p => p.test(bullets))) {
      return NextResponse.json(
        { error: 'No speech detected in audio' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      transcript,
      bullets: bullets.trim(),
    });

  } catch (error) {
    console.error('Voice note processing error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
