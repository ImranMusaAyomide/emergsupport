// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthPage from "./pages/auth/AuthPage";

// Placeholder — we'll replace this with the real MapPage next
function MapPage() {
  const { user, logout } = useAuth();
  return (
    <div style={{
      minHeight: "100vh",
      background: "#080a0d",
      color: "#e8eaf0",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "monospace",
      gap: 12,
    }}>
      <div style={{ fontSize: 40 }}>🗺️</div>
      <p style={{ fontSize: 18, fontWeight: 700 }}>Map goes here</p>
      <p style={{ fontSize: 13, color: "#5a6070" }}>Logged in as: {user?.phone}</p>
      <p style={{ fontSize: 12, color: "#2e333d" }}>Trust tier: {user?.tier} · Score: {user?.trustScore}</p>
      <button
        onClick={logout}
        style={{
          marginTop: 16,
          background: "none",
          border: "1px solid #1e2229",
          color: "#5a6070",
          padding: "8px 20px",
          borderRadius: 6,
          cursor: "pointer",
          fontSize: 12,
        }}
      >
        Sign out
      </button>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MapPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}