// src/context/AuthContext.jsx
import { createContext, useContext, useReducer, useEffect, useCallback, useRef } from "react";
import { refreshAccessToken } from "../services/authService";

// ─── Token storage (memory + sessionStorage) ────────────────────────────────
// Access token stays in memory only (XSS protection).
// Refresh token goes to sessionStorage (tab-scoped, survives F5, gone on close).
// For persistent login across sessions: move refresh token to httpOnly cookie (server-side).

let _accessToken = null;

function saveRefreshToken(token) {
  if (token) sessionStorage.setItem("_rt", token);
  else sessionStorage.removeItem("_rt");
}
function loadRefreshToken() {
  return sessionStorage.getItem("_rt");
}

// ─── Reducer ─────────────────────────────────────────────────────────────────

const initialState = {
  status: "idle", // idle | loading | authenticated | unauthenticated
  user: null,
  error: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case "LOADING":
      return { ...state, status: "loading", error: null };
    case "LOGIN_SUCCESS":
      return { status: "authenticated", user: action.payload, error: null };
    case "LOGOUT":
      return { status: "unauthenticated", user: null, error: null };
    case "ERROR":
      return { ...state, status: "unauthenticated", error: action.payload };
    default:
      return state;
  }
}

// ─── Context 

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const refreshTimerRef = useRef(null);

  // ── Logout 
  const logout = useCallback(() => {
    _accessToken = null;
    saveRefreshToken(null);
    sessionStorage.removeItem("_user");
    clearTimeout(refreshTimerRef.current);
    dispatch({ type: "LOGOUT" });
  }, []);

  // ── Schedule silent token refresh 
  const scheduleRefresh = useCallback((expiresInMs) => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    // Refresh 60s before expiry
    const delay = Math.max(expiresInMs - 60_000, 5_000);
    refreshTimerRef.current = setTimeout(async () => {
      const rt = loadRefreshToken();
      if (!rt) return logout();
      try {
        const { accessToken } = await refreshAccessToken(rt);
        _accessToken = accessToken;
        scheduleRefresh(3_600_000); // assume 1h expiry on refresh
      } catch {
        logout();
      }
    }, delay);
  }, [logout]);

  // ── Update user (e.g. after profile setup) ────────────────────────────────
  const updateUser = useCallback((patch) => {
    dispatch((prev) => {
      const updated = { ...prev.user, ...patch };
      sessionStorage.setItem("_user", JSON.stringify(updated));
      return { type: "LOGIN_SUCCESS", payload: updated };
    });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook 

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

// ─── Get raw access token (for API calls) 
// Usage: const token = getAccessToken(); fetch(url, { headers: { Authorization: `Bearer ${token}` } })

export function getAccessToken() {
  return _accessToken;
}