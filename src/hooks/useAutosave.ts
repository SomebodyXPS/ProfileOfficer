import { useCallback, useEffect, useRef, useState } from 'react';
import { classifyStorageError } from '../db/index';
import { updateDocument } from '../db/docs';
import type { ProfileDocument } from '../types/document';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface UseAutosaveOptions {
  delayMs?: number;
  enabled?: boolean;
  onSaved?: (doc: ProfileDocument) => void;
}

export function useAutosave(
  doc: ProfileDocument | null,
  options: UseAutosaveOptions = {},
) {
  const { delayMs = 600, enabled = true, onSaved } = options;

  const [status, setStatus] = useState<SaveStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const lastSerializedRef = useRef<string>('');
  const latestDocRef = useRef<ProfileDocument | null>(doc);
  const mountedRef = useRef(true);

  latestDocRef.current = doc;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const persistNow = useCallback(
    async (target: ProfileDocument) => {
      if (mountedRef.current) {
        setStatus('saving');
        setErrorMessage(null);
      }

      try {
        const saved = await updateDocument(target);
        lastSerializedRef.current = JSON.stringify({
          ...target,
          updatedAt: saved.updatedAt,
        });

        if (mountedRef.current) {
          setStatus('saved');
          setLastSavedAt(saved.updatedAt);
          onSaved?.(saved);
        }
      } catch (err) {
        const storageErr = classifyStorageError(err);
        if (mountedRef.current) {
          setStatus('error');
          setErrorMessage(storageErr.message);
        }
      }
    },
    [onSaved],
  );

  const flush = useCallback(async () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const target = latestDocRef.current;
    if (!target) {
      return;
    }
    await persistNow(target);
  }, [persistNow]);

  useEffect(() => {
    if (!doc || !enabled) {
      return;
    }

    const serialized = JSON.stringify(doc);
    if (!lastSerializedRef.current) {
      lastSerializedRef.current = serialized;
      return;
    }

    if (serialized === lastSerializedRef.current) {
      return;
    }

    setStatus('saving');

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      void persistNow(doc);
    }, delayMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [doc, delayMs, enabled, persistNow]);

  return {
    status,
    errorMessage,
    lastSavedAt,
    flush,
  };
}
