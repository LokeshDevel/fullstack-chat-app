import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { LoaderCircle } from "lucide-react";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";
import { useAuthStore } from "./store/useAuthStore";
import { useThemeStore } from "./store/useThemeStore";

export default function App() {
  const { authUser, checkAuth, checking } = useAuthStore();
  const theme = useThemeStore(state => state.theme);
  useEffect(() => {
    const controller = new AbortController();
    checkAuth(controller.signal);
    return () => controller.abort();
  }, [checkAuth]);

  const redirect = <Navigate replace to={authUser ? "/" : "/login"} />;
  return (
    <div className="app" data-theme={theme}>
      {checking ? <div className="splash" role="status"><LoaderCircle className="spin" /> Opening Chatty…</div> :
        <>
          <Navbar />
          <Routes>
            <Route path="/" element={authUser ? <HomePage /> : redirect} />
            <Route path="/signup" element={authUser ? redirect : <AuthPage key="signup" signup />} />
            <Route path="/login" element={authUser ? redirect : <AuthPage key="login" />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/profile" element={authUser ? <ProfilePage /> : redirect} />
            <Route path="*" element={redirect} />
          </Routes>
        </>}
      <Toaster position="bottom-center" />
    </div>
  );
}
