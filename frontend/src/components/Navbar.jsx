import { Link, useLocation } from "react-router-dom";
import { LogOut, Settings, Sun, Moon } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";
import Avatar from "./Avatar";

export default function Navbar() {
  const { authUser, demo, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const { pathname } = useLocation();
  const onAuthPage = !authUser && pathname !== "/settings";
  const light = theme === "light";
  return (
    <header className={onAuthPage ? "topbar floating" : "topbar"}>
      <Link className="brand" to="/"><img src="/chatty.svg" alt="" />Chatty</Link>
      <nav aria-label="Account">
        {demo && <span className="demo-label">Demo</span>}
        {onAuthPage
          ? <button type="button" className="icon theme-toggle" aria-label={light ? "Use dark mode" : "Use light mode"}
              onClick={() => setTheme(light ? "dark" : "light")}>{light ? <Moon /> : <Sun />}</button>
          : <Link className="icon" aria-label="Settings" title="Settings" to="/settings"><Settings /></Link>}
        {authUser && <>
          <Link to="/profile" title="Profile" aria-label="Profile"><Avatar user={authUser} size={36} /></Link>
          <button className="logout" onClick={logout} aria-label={demo ? "Exit demo" : "Sign out"}>
            <LogOut size={18} /><span>{demo ? "Exit demo" : "Sign out"}</span>
          </button>
        </>}
      </nav>
    </header>
  );
}
