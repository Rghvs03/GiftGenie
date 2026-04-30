"use client";

import { useCallback } from 'react';
import { normalizeQuery } from '@/features/search/services/normalizeQuery';
import { useVoiceInput } from './useVoiceInput';

type UseVoiceSearchOptions = {
  onFinalQuery: (query: string) => void;
  onInterimQuery?: (query: string) => void;
};

export function useVoiceSearch({ onFinalQuery, onInterimQuery }: UseVoiceSearchOptions) {
  const voice = useVoiceInput({
    interimResults: true,
    onInterimTranscript: (transcript) => {
      if (onInterimQuery) {
        onInterimQuery(transcript);
      }
    },
    onFinalTranscript: (transcript) => {
      const cleaned = transcript.trim();
      const normalized = normalizeQuery(transcript);
      if (normalized) {
        onFinalQuery(cleaned);
      }
    },
  });

  const triggerVoiceSearch = useCallback(() => {
    if (!voice.isSupported) return;
    voice.start();
  }, [voice]);

  return {
    ...voice,
    triggerVoiceSearch,
  };
}
