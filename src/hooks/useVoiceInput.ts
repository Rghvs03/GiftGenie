"use client";

import { useCallback, useEffect, useRef, useState } from 'react';

type VoiceStatus = 'idle' | 'listening' | 'processing' | 'error' | 'unsupported';
export type VoiceInputErrorCode =
  | 'unsupported'
  | 'permission-denied'
  | 'no-speech'
  | 'audio-capture'
  | 'network'
  | 'aborted'
  | 'unknown';

export type VoiceInputError = {
  code: VoiceInputErrorCode;
  message: string;
};

type SpeechRecognitionAlternative = { transcript: string };
type SpeechRecognitionResultLike = {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternative;
};
type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

type VoiceInputOptions = {
  lang?: string;
  continuous?: boolean;
  interimResults?: boolean;
  maxAlternatives?: number;
  onFinalTranscript?: (transcript: string) => void;
  onInterimTranscript?: (transcript: string) => void;
};

type VoiceInputState = {
  isSupported: boolean;
  status: VoiceStatus;
  transcript: string;
  interimTranscript: string;
  error: VoiceInputError | null;
  start: () => void;
  stop: () => void;
  reset: () => void;
};

function mapSpeechError(error?: string): VoiceInputError {
  switch (error) {
    case 'not-allowed':
    case 'service-not-allowed':
      return { code: 'permission-denied', message: 'Microphone permission denied.' };
    case 'no-speech':
      return { code: 'no-speech', message: 'No speech detected. Please try again.' };
    case 'audio-capture':
      return { code: 'audio-capture', message: 'No microphone was found.' };
    case 'network':
      return { code: 'network', message: 'Network issue during voice recognition.' };
    case 'aborted':
      return { code: 'aborted', message: 'Voice recognition was stopped.' };
    default:
      return { code: 'unknown', message: 'Voice recognition failed. Please try again.' };
  }
}

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;

  const target = window as Window & {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };

  return target.SpeechRecognition || target.webkitSpeechRecognition || null;
}

export function useVoiceInput(options: VoiceInputOptions = {}): VoiceInputState {
  const {
    lang = 'en-US',
    continuous = false,
    interimResults = true,
    maxAlternatives = 1,
    onFinalTranscript,
    onInterimTranscript,
  } = options;

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const hasFinalTranscriptRef = useRef(false);
  const [isSupported, setIsSupported] = useState(false);
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<VoiceInputError | null>(null);

  useEffect(() => {
    const ctor = getSpeechRecognitionCtor();
    const supported = Boolean(ctor);
    setIsSupported(supported);
    if (!supported) {
      setStatus('unsupported');
      setError({ code: 'unsupported', message: 'Voice input is not supported in this browser.' });
    }
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const reset = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setError(null);
    if (status !== 'unsupported') {
      setStatus('idle');
    }
  }, [status]);

  const start = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setStatus('unsupported');
      setError({ code: 'unsupported', message: 'Voice input is not supported in this browser.' });
      return;
    }

    if (status === 'listening') {
      return;
    }

    setError(null);
    setInterimTranscript('');
    hasFinalTranscriptRef.current = false;

    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.maxAlternatives = maxAlternatives;

    recognition.onstart = () => {
      setStatus('listening');
    };

    recognition.onresult = (event) => {
      let finalText = '';
      let interimText = '';

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const text = result[0]?.transcript?.trim() ?? '';
        if (!text) continue;

        if (result.isFinal) {
          finalText = `${finalText} ${text}`.trim();
        } else {
          interimText = `${interimText} ${text}`.trim();
        }
      }

      if (interimText) {
        setInterimTranscript(interimText);
        onInterimTranscript?.(interimText);
      }

      if (finalText) {
        hasFinalTranscriptRef.current = true;
        setTranscript(finalText);
        setInterimTranscript('');
        setError(null);
        setStatus('processing');
        onFinalTranscript?.(finalText);
      }
    };

    recognition.onerror = (event) => {
      const mapped = mapSpeechError(event.error);
      if (mapped.code === 'network' && hasFinalTranscriptRef.current) {
        return;
      }
      if (mapped.code !== 'aborted') {
        setError(mapped);
        setStatus(mapped.code === 'unsupported' ? 'unsupported' : 'error');
      }
    };

    recognition.onend = () => {
      setStatus((previous) => {
        if (previous === 'unsupported' || previous === 'error') {
          return previous;
        }
        return 'idle';
      });
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [
    continuous,
    interimResults,
    lang,
    maxAlternatives,
    onFinalTranscript,
    onInterimTranscript,
  ]);

  useEffect(
    () => () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    },
    [],
  );

  return {
    isSupported,
    status,
    transcript,
    interimTranscript,
    error,
    start,
    stop,
    reset,
  };
}
