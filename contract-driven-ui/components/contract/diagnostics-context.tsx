"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState
} from "react";
import { DiagnosticsItem } from "@/lib/contract/types";

type DiagnosticsContextValue = {
  diagnostics: DiagnosticsItem[];
  addDiagnostic: (item: DiagnosticsItem) => void;
  clearDiagnostics: () => void;
};

const DiagnosticsContext = createContext<DiagnosticsContextValue | null>(null);

export function DiagnosticsProvider({ children }: { children: ReactNode }) {
  const [diagnostics, setDiagnostics] = useState<DiagnosticsItem[]>([]);

  const addDiagnostic = useCallback((item: DiagnosticsItem) => {
    setDiagnostics((current) => {
      if (current.some((existing) => existing.id === item.id)) {
        return current;
      }
      return [...current, item];
    });
  }, []);

  const clearDiagnostics = useCallback(() => {
    setDiagnostics([]);
  }, []);

  const value = useMemo(
    () => ({ diagnostics, addDiagnostic, clearDiagnostics }),
    [diagnostics, addDiagnostic, clearDiagnostics]
  );

  return (
    <DiagnosticsContext.Provider value={value}>
      {children}
    </DiagnosticsContext.Provider>
  );
}

export function useDiagnostics() {
  const context = useContext(DiagnosticsContext);
  if (!context) {
    throw new Error("Diagnostics context missing");
  }
  return context;
}
