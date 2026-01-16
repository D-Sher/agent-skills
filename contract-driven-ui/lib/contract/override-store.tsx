"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { SiteContract } from "./types";

const OVERRIDE_KEY = "contract-overrides";
const ROLE_KEY = "contract-role";

export type OverrideState = {
  overrides: Record<string, SiteContract>;
  role: string;
  setRole: (role: string) => void;
  setOverride: (siteId: string, override: SiteContract) => void;
  clearOverride: (siteId: string) => void;
};

const OverrideContext = createContext<OverrideState | null>(null);

export function OverrideProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<Record<string, SiteContract>>({});
  const [role, setRoleState] = useState("guest");

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const raw = window.localStorage.getItem(OVERRIDE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Record<string, SiteContract>;
        setOverrides(parsed ?? {});
      } catch (error) {
        console.warn("Failed to parse overrides", error);
      }
    }
    const roleValue = window.localStorage.getItem(ROLE_KEY);
    if (roleValue) {
      setRoleState(roleValue);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    window.localStorage.setItem(OVERRIDE_KEY, JSON.stringify(overrides));
  }, [overrides]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    window.localStorage.setItem(ROLE_KEY, role);
  }, [role]);

  const setOverride = (siteId: string, override: SiteContract) => {
    setOverrides((current) => ({ ...current, [siteId]: override }));
  };

  const clearOverride = (siteId: string) => {
    setOverrides((current) => {
      const next = { ...current };
      delete next[siteId];
      return next;
    });
  };

  const setRole = (nextRole: string) => {
    setRoleState(nextRole);
  };

  const value = useMemo(
    () => ({ overrides, role, setRole, setOverride, clearOverride }),
    [overrides, role]
  );

  return (
    <OverrideContext.Provider value={value}>
      {children}
    </OverrideContext.Provider>
  );
}

export function useOverrideStore() {
  const context = useContext(OverrideContext);
  if (!context) {
    throw new Error("Override store missing in tree");
  }
  return context;
}

export function applyOverride(base: SiteContract, override?: SiteContract) {
  return override ?? base;
}
