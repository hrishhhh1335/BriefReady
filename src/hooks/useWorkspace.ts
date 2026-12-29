import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnalysisApiError,
  AnalysisResult,
  ClientQuestion,
  DeliverableCheckItem,
  DIMENSIONS,
  DimensionKey,
  EditableBrief,
  ExtractedItem,
} from '../types';
import {
  getAiDimensionStatus,
  getEffectiveDimensionStatus,
  runDemoAnalysis,
} from '../utils/analysisEngine';

const STORAGE_KEY = 'briefready_workspace_v1';

interface WorkspaceState {
  inputText: string;
  analysis: AnalysisResult | null;
  savedAt: string | null;
}

export function useWorkspace() {
  const [inputText, setInputTextState] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<AnalysisApiError | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Restore saved workspace if available on mount
  const [hasSavedWorkspace, setHasSavedWorkspace] = useState(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: WorkspaceState = JSON.parse(raw);
        if (parsed.analysis) {
          setInputTextState(parsed.inputText || '');
          setAnalysis(parsed.analysis);
          setSavedAt(parsed.savedAt || null);
          setHasSavedWorkspace(true);
        }
      }
    } catch {
      // Ignore corrupt storage
    }
  }, []);

  // Cancel any in-flight request on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const setInputText = useCallback((val: string) => {
    setInputTextState(val);
    setAnalysisError((prev) => (prev ? null : prev));
  }, []);

  const clearError = useCallback(() => {
    setAnalysisError(null);
  }, []);

  const abortInFlight = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  const analyze = useCallback(
    async (text?: string): Promise<AnalysisResult | null> => {
      const target = (text ?? inputText).trim();
      if (!target) return null;

      abortInFlight();
      const controller = new AbortController();
      abortRef.current = controller;

      setInputTextState(target);
      setAnalysisError(null);
      setIsAnalyzing(true);

      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ message: target }),
          signal: controller.signal,
        });

        let payload: unknown = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }

        if (!response.ok) {
          const apiErr = (payload as { error?: Partial<AnalysisApiError> } | null)?.error;
          setAnalysisError({
            code: apiErr?.code ?? `HTTP_${response.status}`,
            message:
              apiErr?.message ??
              'Unable to analyze this request right now. Please retry or run Demo Mode manually.',
            retryable: typeof apiErr?.retryable === 'boolean' ? apiErr.retryable : response.status >= 500 || response.status === 429,
            requestId: apiErr?.requestId ?? response.headers.get('X-Request-Id') ?? undefined,
            details: Array.isArray(apiErr?.details) ? apiErr.details : undefined,
          });
          return null;
        }

        const candidate = payload as Partial<AnalysisResult> | null;
        if (
          !candidate ||
          typeof candidate !== 'object' ||
          !Array.isArray(candidate.items) ||
          !candidate.brief ||
          typeof candidate.brief !== 'object' ||
          typeof candidate.originalMessage !== 'string'
        ) {
          setAnalysisError({
            code: 'INVALID_RESPONSE',
            message:
              'The analysis endpoint returned an unexpected response. Ensure the API server is running or use Demo Mode below.',
            retryable: true,
            requestId: response.headers.get('X-Request-Id') ?? undefined,
          });
          return null;
        }

        const result = candidate as AnalysisResult;
        setAnalysis(result);
        setAnalysisError(null);
        return result;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return null;
        }
        setAnalysisError({
          code: 'NETWORK_ERROR',
          message:
            'Could not reach the analysis API. Check your connection and retry, or run Demo Mode manually below.',
          retryable: true,
        });
        return null;
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          setIsAnalyzing(false);
        }
      }
    },
    [abortInFlight, inputText]
  );

  const runDemoFallback = useCallback(
    (text?: string): AnalysisResult | null => {
      const target = (text ?? inputText).trim();
      if (!target) return null;

      abortInFlight();
      setIsAnalyzing(false);
      setAnalysisError(null);
      setInputTextState(target);

      const demo = runDemoAnalysis(target);
      const totalClaims = demo.items.filter((i) => i.status !== 'Missing').length;
      const verifiedClaims = demo.items.filter(
        (i) => (i.status === 'Confirmed' || i.status === 'Unclear') && i.startIndex !== null
      ).length;
      const downgradedClaims = demo.items.filter((i) => i.status === 'Unverified').length;
      const missingDimensions = DIMENSIONS.filter((dim) => {
        const dimItems = demo.items.filter((i) => i.dimension === dim.key);
        return dimItems.length === 0 || dimItems.every((i) => i.status === 'Missing');
      }).length;

      const wrapped: AnalysisResult = {
        ...demo,
        isDemoMode: true,
        analysisMeta: {
          mode: 'demo',
          quoteLockStats: {
            totalClaims,
            verifiedClaims,
            downgradedClaims,
            missingDimensions,
          },
        },
      };
      setAnalysis(wrapped);
      return wrapped;
    },
    [abortInFlight, inputText]
  );

  const saveWorkspace = useCallback(() => {
    const timestamp = new Date().toISOString();
    const payload: WorkspaceState = { inputText, analysis, savedAt: timestamp };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    setSavedAt(timestamp);
    setHasSavedWorkspace(true);
  }, [inputText, analysis]);

  const restoreWorkspace = useCallback(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed: WorkspaceState = JSON.parse(raw);
      abortInFlight();
      setIsAnalyzing(false);
      setAnalysisError(null);
      setInputTextState(parsed.inputText || '');
      setAnalysis(parsed.analysis || null);
      setSavedAt(parsed.savedAt || null);
      return true;
    } catch {
      return false;
    }
  }, [abortInFlight]);

  const resetWorkspace = useCallback(() => {
    abortInFlight();
    setIsAnalyzing(false);
    setAnalysisError(null);
    setInputTextState('');
    setAnalysis(null);
    setSavedAt(null);
    localStorage.removeItem(STORAGE_KEY);
    setHasSavedWorkspace(false);
  }, [abortInFlight]);

  const startNewAnalysis = useCallback(() => {
    abortInFlight();
    setIsAnalyzing(false);
    setAnalysisError(null);
    setAnalysis(null);
    setInputTextState('');
  }, [abortInFlight]);

  const updateItem = useCallback((updated: ExtractedItem) => {
    setAnalysis((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((item) => (item.id === updated.id ? updated : item)),
          }
        : prev
    );
  }, []);

  const addItem = useCallback((newItem: ExtractedItem) => {
    setAnalysis((prev) => (prev ? { ...prev, items: [...prev.items, newItem] } : prev));
  }, []);

  const deleteItem = useCallback((id: string) => {
    setAnalysis((prev) =>
      prev ? { ...prev, items: prev.items.filter((item) => item.id !== id) } : prev
    );
  }, []);

  const updateBrief = useCallback((patch: Partial<EditableBrief>) => {
    setAnalysis((prev) => (prev ? { ...prev, brief: { ...prev.brief, ...patch } } : prev));
  }, []);

  const setChecklist = useCallback((updater: (items: DeliverableCheckItem[]) => DeliverableCheckItem[]) => {
    setAnalysis((prev) =>
      prev ? { ...prev, deliverablesChecklist: updater(prev.deliverablesChecklist) } : prev
    );
  }, []);

  const toggleDimensionConfirmed = useCallback(
    (dim: DimensionKey) => {
      if (!analysis) return;

      const currentEff = getEffectiveDimensionStatus(
        dim,
        analysis.items,
        analysis.dimensionOverrides
      );
      const existingOverride = analysis.dimensionOverrides?.[dim];
      const aiStatus =
        existingOverride?.originalStatus ??
        getAiDimensionStatus(analysis.items.filter((i) => i.dimension === dim));
      const nextConfirmed = currentEff.status !== 'Confirmed';

      const nextOverrides = {
        ...(analysis.dimensionOverrides ?? {}),
      };

      // If toggling back to the original AI status, remove the override cleanly
      if (nextConfirmed === (aiStatus === 'Confirmed')) {
        delete nextOverrides[dim];
      } else {
        nextOverrides[dim] = {
          userConfirmed: nextConfirmed,
          originalStatus: aiStatus,
        };
      }

      const nextAnalysis: AnalysisResult = {
        ...analysis,
        dimensionOverrides: nextOverrides,
      };

      setAnalysis(nextAnalysis);

      try {
        const timestamp = new Date().toISOString();
        const payload: WorkspaceState = {
          inputText: analysis.originalMessage,
          analysis: nextAnalysis,
          savedAt: timestamp,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        setSavedAt(timestamp);
        setHasSavedWorkspace(true);
      } catch {
        // Ignore storage quota errors
      }
    },
    [analysis]
  );

  const setQuestions = useCallback((updater: (items: ClientQuestion[]) => ClientQuestion[]) => {
    setAnalysis((prev) => (prev ? { ...prev, questions: updater(prev.questions) } : prev));
  }, []);

  return {
    inputText,
    setInputText,
    analysis,
    savedAt,
    hasSavedWorkspace,
    isAnalyzing,
    analysisError,
    clearError,
    analyze,
    runDemoFallback,
    saveWorkspace,
    restoreWorkspace,
    resetWorkspace,
    startNewAnalysis,
    updateItem,
    addItem,
    deleteItem,
    updateBrief,
    setChecklist,
    setQuestions,
    toggleDimensionConfirmed,
  };
}
