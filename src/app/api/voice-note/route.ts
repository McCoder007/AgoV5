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

    if (!transcript || transcript.trim().length === 0) {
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
            content: `You are a helpful assistant that summarizes voice notes into clear, concise bullet points. 
Focus on:
- Action items and tasks
- Key points and decisions
- Important details and deadlines
- Names and references mentioned

Format rules:
- Use bullet points (•) for each item
- Keep each bullet concise (1-2 lines max)
- Omit filler words and rambling
- Preserve important specifics (dates, names, numbers)
- If the content is very short or simple, just return 1-2 bullets`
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
