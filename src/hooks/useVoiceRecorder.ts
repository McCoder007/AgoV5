'use client';

import { useState, useRef, useCallback } from 'react';

export type RecordingState = 'idle' | 'recording' | 'processing';

interface UseVoiceRecorderReturn {
  state: RecordingState;
  error: string | null;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<Blob | null>;
  processRecording: (blob: Blob) => Promise<{ transcript: string; bullets: string } | null>;
  clearError: () => void;
}

export function useVoiceRecorder(): UseVoiceRecorderReturn {
  const [state, setState] = useState<RecordingState>('idle');
  const [error, setError] = useState<string | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const mimeTypeRef = useRef<string>('audio/webm');

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      chunksRef.current = [];

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        } 
      });
      streamRef.current = stream;

      // Determine supported mime type (prefer mp4 for iOS compatibility)
      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4';
      } else if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mimeType = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/webm')) {
        mimeType = 'audio/webm';
      }
      mimeTypeRef.current = mimeType;

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onerror = () => {
        setError('Recording failed');
        setState('idle');
      };

      // Start recording with timeslice for continuous data
      mediaRecorder.start(1000);
      setState('recording');

    } catch (err) {
      // Handle permission denied or other errors
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setError('Microphone access required');
        } else if (err.name === 'NotFoundError') {
          setError('No microphone found');
        } else {
          setError('Could not start recording');
        }
      } else {
        setError('Could not start recording');
      }
      setState('idle');
    }
  }, []);

  const stopRecording = useCallback((): Promise<Blob | null> => {
    return new Promise((resolve) => {
      if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
        resolve(null);
        return;
      }

      const mimeType = mimeTypeRef.current;
      
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        
        // Clean up stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
        
        setState('idle');
        resolve(blob);
      };

      mediaRecorderRef.current.stop();
    });
  }, []);

  const processRecording = useCallback(async (blob: Blob): Promise<{ transcript: string; bullets: string } | null> => {
    if (!blob) {
      setError('No recording to process');
      return null;
    }

    // Check minimum duration (rough estimate: 1KB = ~0.5 seconds for compressed audio)
    if (blob.size < 2000) {
      setError('Recording too short');
      return null;
    }

    setState('processing');
    setError(null);

    try {
      const formData = new FormData();
      
      // Determine file extension based on mime type
      const extension = blob.type.includes('mp4') ? 'm4a' : 'webm';
      formData.append('audio', blob, `recording.${extension}`);

      const response = await fetch('/api/voice-note', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process recording');
      }

      setState('idle');
      
      return {
        transcript: data.transcript,
        bullets: data.bullets,
      };

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to process. Try again.';
      setError(message);
      setState('idle');
      return null;
    }
  }, []);

  return {
    state,
    error,
    startRecording,
    stopRecording,
    processRecording,
    clearError,
  };
}
