import { useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import PublicForm from "./components/PublicForm";
import SecretaryLogin from "./components/SecretaryLogin";
import SecretaryPanel from "./components/SecretaryPanel";
import { Toaster } from "react-hot-toast";


export default function App() {
  const [isSecretary, setIsSecretary] = useState(!!localStorage.getItem("brgy532_token"));
  const navigate = useNavigate();
 
  const handleLogout = () => {
    setIsSecretary(false);
    localStorage.removeItem("brgy532_token");
    localStorage.removeItem("brgy532_role");
    navigate("/"); 
  };

  return (
    <>
    <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
    <Routes>
      <Route 
        path="/" 
        element={<PublicForm onSecretary={() => navigate("/secretary")} />} 
      />
      <Route 
        path="/secretary" 
        element={
          !isSecretary ? (
            <SecretaryLogin
              onSuccess={() => setIsSecretary(true)}
              onBack={() => navigate("/")}
            />
          ) : (
            <SecretaryPanel onLogout={handleLogout} />
          )
        } 
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  );
}