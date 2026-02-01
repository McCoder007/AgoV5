'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

export type RecordingState = 'idle' | 'recording' | 'preparing' | 'processing';

export const MAX_DURATION_SECONDS = 180; // 3 minutes

interface UseVoiceRecorderReturn {
  state: RecordingState;
  error: string | null;
  elapsedSeconds: number;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<Blob | null>;
  processRecording: (blob: Blob) => Promise<{ transcript: string; bullets: string } | null>;
  clearError: () => void;
}

export function useVoiceRecorder(): UseVoiceRecorderReturn {
  const [state, setState] = useState<RecordingState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const mimeTypeRef = useRef<string>('audio/webm');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const preparingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopRecordingRef = useRef<(() => Promise<Blob | null>) | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      chunksRef.current = [];

      let stream: MediaStream;

      // Reuse existing stream if available (avoids iOS re-prompting for permission)
      if (streamRef.current && streamRef.current.getAudioTracks().length > 0) {
        stream = streamRef.current;
        // Re-enable muted tracks
        stream.getAudioTracks().forEach(track => {
          track.enabled = true;
        });
      } else {
        // Request microphone access only if no cached stream
        stream = await navigator.mediaDevices.getUserMedia({ 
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
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType: mimeTypeRef.current });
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
      setElapsedSeconds(0);

      // Start timer interval
      intervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => {
          const newSeconds = prev + 1;
          // Auto-stop when limit is reached
          if (newSeconds >= MAX_DURATION_SECONDS) {
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
            // Trigger auto-stop via the stored stopRecording function
            if (stopRecordingRef.current) {
              stopRecordingRef.current();
            }
            return MAX_DURATION_SECONDS;
          }
          return newSeconds;
        });
      }, 1000);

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
      // Clear timer interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
        setElapsedSeconds(0);
        resolve(null);
        return;
      }

      const mimeType = mimeTypeRef.current;
      
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        
        // Mute tracks instead of stopping them to preserve permission on iOS
        // This prevents the 60-second timeout that triggers re-prompting
        if (streamRef.current) {
          streamRef.current.getAudioTracks().forEach(track => {
            track.enabled = false;
          });
          // Keep streamRef populated - don't null it
        }
        
        setState('idle');
        setElapsedSeconds(0);
        resolve(blob);
      };

      mediaRecorderRef.current.stop();
    });
  }, []);

  // Store stopRecording in ref so it can be called from interval
  useEffect(() => {
    stopRecordingRef.current = stopRecording;
  }, [stopRecording]);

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

    setState('preparing');
    setError(null);

    // Let header fade out (0.3s) before showing processing message
    await new Promise<void>((resolve) => {
      preparingTimeoutRef.current = setTimeout(resolve, 300);
    });
    preparingTimeoutRef.current = null;

    setState('processing');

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

  // Cleanup interval and stream on unmount / page unload
  useEffect(() => {
    const cleanupStream = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };

    // Clean up when page is about to unload
    window.addEventListener('beforeunload', cleanupStream);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (preparingTimeoutRef.current) {
        clearTimeout(preparingTimeoutRef.current);
        preparingTimeoutRef.current = null;
      }
      window.removeEventListener('beforeunload', cleanupStream);
      cleanupStream();
    };
  }, []);

  return {
    state,
    error,
    elapsedSeconds,
    startRecording,
    stopRecording,
    processRecording,
    clearError,
  };
}
