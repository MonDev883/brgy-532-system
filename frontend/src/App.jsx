import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import PublicForm from "./components/PublicForm";
import SecretaryLogin from "./components/SecretaryLogin";
import SecretaryPanel from "./components/SecretaryPanel";
import { Toaster } from "react-hot-toast";
import { useBarangay } from "./context/BarangayContext";

export default function App() {
  const { token, setToken, clearToken } = useBarangay();
  const isSecretary = Boolean(token);
  const navigate = useNavigate();

  const handleLoginSuccess = (newToken) => {
    // Works whether SecretaryLogin passes the token directly
    // OR saves it to localStorage before calling onSuccess()
    const savedToken = newToken || localStorage.getItem("brgy532_token") || "";
    setToken(savedToken);
  };

  const handleLogout = () => {
    clearToken(); // removes "brgy532_token" & empties residentsList/applications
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
                onSuccess={handleLoginSuccess}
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