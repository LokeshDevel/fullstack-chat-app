import { ArrowLeft, Moon, Sun } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";

export default function SettingsPage() {
  const { theme, setTheme, enterToSend, setEnterToSend } = useThemeStore();
  const { authUser } = useAuthStore();
  return (
    <main className="account">
      <Link to="/"><ArrowLeft size={17} />{authUser ? "Messages" : "Sign in"}</Link>
      <h1>Settings</h1>
      <p>Customize Chatty on this device.</p>
      <section className="account-form">
        <h2>Appearance</h2>
        <div className="choices">
          <button className="secondary" aria-pressed={theme === "light"} onClick={() => setTheme("light")}><Sun />Light</button>
          <button className="secondary" aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}><Moon />Dark</button>
        </div>
        <div className="example">
          <div className="message"><p className="bubble">Free for coffee?</p></div>
          <div className="message mine"><p className="bubble">See you at ten! ☕</p></div>
        </div>
        <label className="preference">
          <span>Send with Enter<small>{enterToSend ? "Use Shift + Enter for a new line." : "Press Enter for a new line and tap Send to send."}</small></span>
          <input type="checkbox" checked={enterToSend} onChange={event => setEnterToSend(event.target.checked)} />
        </label>
      </section>
    </main>
  );
}
