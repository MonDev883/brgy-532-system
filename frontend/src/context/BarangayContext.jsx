import { createContext, useContext } from "react";
import { useBarangayData } from "../hooks/useBarangayData"; // Adjust path if needed

// 1. Create the Context (the empty container)
const BarangayContext = createContext();

// 2. Create the Provider (the component that fills the container)
export function BarangayProvider({ children }) {
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  
  // Call your hook here, once, at the very top level
  const barangayData = useBarangayData(API_URL);

  return (
    <BarangayContext.Provider value={{ ...barangayData, API_URL }}>
      {children}
    </BarangayContext.Provider>
  );
}

// 3. Create a custom hook shortcut for your components to use
export function useBarangay() {
  return useContext(BarangayContext);
}