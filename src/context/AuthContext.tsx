// src/context/AuthContext.tsx
import React, { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { UserRole } from "../types/auth";

type AuthState = {
  role: UserRole | null;
  className: string | null; // used for class teachers
};

type AuthContextValue = AuthState & {
  setRole: (role: UserRole | null) => void;
  setClassName: (className: string | null) => void;
  setAuth: (next: AuthState) => void;
  resetAuth: () => void;
};

const STORAGE_KEY = "school_admin_auth_v1";

function readStoredAuth(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { role: null, className: null };
    const parsed = JSON.parse(raw) as Partial<AuthState>;
    return {
      role: (parsed.role ?? null) as UserRole | null,
      className: typeof parsed.className === "string" ? parsed.className : null,
    };
  } catch {
    return { role: null, className: null };
  }
}

function writeStoredAuth(state: AuthState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>(() => {
    // localStorage exists in browser; during build it's fine because useState initializer runs client-side
    if (typeof window === "undefined") return { role: null, className: null };
    return readStoredAuth();
  });

  const value = useMemo<AuthContextValue>(() => {
    const setAuth = (next: AuthState) => {
      setState(next);
      if (typeof window !== "undefined") writeStoredAuth(next);
    };

    const setRole = (role: UserRole | null) => {
      setAuth({ role, className: role === "class_teacher" ? state.className : null });
    };

    const setClassName = (className: string | null) => {
      setAuth({ role: state.role, className });
    };

    const resetAuth = () => setAuth({ role: null, className: null });

    return {
      role: state.role,
      className: state.className,
      setRole,
      setClassName,
      setAuth,
      resetAuth,
    };
  }, [state]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
