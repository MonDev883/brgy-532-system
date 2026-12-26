import { createContext, useContext, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { useBarangayData } from "../hooks/useBarangayData";

// 1. Create the Context (the empty container)
const BarangayContext = createContext();

// Match the exact localStorage key used in Secretary login component
const TOKEN_KEY = "brgy532_token";

// 2. Create the Provider (the component that fills the container)
export function BarangayProvider({ children }) {
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

  // Keep auth token in React state (restores automatically on page refresh)
  const [token, setTokenState] = useState(
    () => localStorage.getItem(TOKEN_KEY) || ""
  );

  // Call this on login: updates BOTH localStorage and React state
  const setToken = useCallback((newToken) => {
    if (newToken) {
      localStorage.setItem(TOKEN_KEY, newToken);
      setTokenState(newToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
      setTokenState("");
    }
  }, []);

  // Call this on logout: removes token and clears protected lists automatically
  const clearToken = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem("brgy532_role");
    setTokenState("");
  }, []);

  // Auto-logout handler when the backend returns 401 (expired/invalid JWT)
  const handleUnauthorized = useCallback(() => {
    clearToken();
    toast.error("Session expired. Please log in again.");
  }, [clearToken]);

 // Pass `token` and `handleUnauthorized` into the hook
  const barangayData = useBarangayData(API_URL, token, handleUnauthorized);

  return (
    <BarangayContext.Provider
      value={{
        ...barangayData,
        API_URL,
        token,
        setToken,
        clearToken,
      }}
    >
      {children}
    </BarangayContext.Provider>
  );
}

// 3. Create a custom hook shortcut for your components to use
export function useBarangay() {
  return useContext(BarangayContext);
}