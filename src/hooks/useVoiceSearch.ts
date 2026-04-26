"use client";

import { useCallback } from 'react';
import { normalizeQuery } from '@/services/search/normalizeQuery';
import { useVoiceInput } from './useVoiceInput';

type UseVoiceSearchOptions = {
  onFinalQuery: (query: string) => void;
};

export function useVoiceSearch({ onFinalQuery }: UseVoiceSearchOptions) {
  const voice = useVoiceInput({
    interimResults: false,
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
