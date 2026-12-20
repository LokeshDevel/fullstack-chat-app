import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CirclePlay, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

export default function AuthPage({ signup = false }) {
  const [visible, setVisible] = useState(false);
  const { authenticate, startDemo, pending, authError, clearError } = useAuthStore();
  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (signup) fields.fullName = fields.fullName.trim();
    authenticate(signup ? "signup" : "login", fields);
  }

  return (
    <main className="auth">
      <section className="auth-left">
        <div className="auth-content">
          <h1>{signup ? "Create account" : <>Welcome back <span className="wave">👋</span></>}</h1>
          <p>{signup ? "Join Chatty and start a conversation." : "Sign in to continue your conversations."}</p>
          <form onSubmit={submit} onChange={clearError}>
            {signup && <label>Full name
              <span className="field"><UserRound /><input autoComplete="name" name="fullName" required
                maxLength={80} pattern=".*\S.*" placeholder="Your full name" /></span>
            </label>}
            <label>Email address
              <span className="field"><Mail /><input name="email" type="email" required
                autoComplete="email" placeholder="you@example.com" /></span>
            </label>
            <div>
              <label htmlFor="password">Password</label>
              <div className="field">
                <LockKeyhole />
                <input id="password" type={visible ? "text" : "password"} name="password" required
                  minLength={signup ? 6 : undefined} autoComplete={signup ? "new-password" : "current-password"}
                  placeholder={signup ? "At least 6 characters" : "Enter your password"} />
                <button className="icon" type="button" onClick={() => setVisible(!visible)}
                  aria-label={visible ? "Hide password" : "Show password"}>{visible ? <EyeOff /> : <Eye />}</button>
              </div>
            </div>
            {authError && <p role="alert">{authError}</p>}
            <button className="primary" disabled={pending}>
              {pending ? <><LoaderCircle className="spin" />{signup ? "Creating account…" : "Signing in…"}</>
                : <>{signup ? "Create account" : "Sign in"}<ArrowRight size={19} /></>}
            </button>
          </form>
          {!signup && <>
            <div className="divider">or</div>
            <button className="secondary" disabled={pending} onClick={startDemo}><CirclePlay size={19} />Try the demo</button>
          </>}
          <p className="switch">{signup ? "Already have an account?" : "Don’t have an account?"}{" "}
            <Link onClick={clearError} to={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create account"}</Link>
          </p>
        </div>
      </section>
      <aside className="hero">
        <div className="art">
          <svg viewBox="0 0 600 430" fill="none" aria-hidden="true">
            <path d="M-50 325C36 290 111 341 79 357C46 373 21 303 103 268S363 216 453 123S492 14 477 45S498 109 546 57"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="6 7" />
            <path fill="white" d="M525 38L579 15L563 70L551 49L573 22L545 45Z"/>
            <path fill="currentColor" d="M545 45L548 60L553 52L551 49L573 22Z"/>
            <path fill="white" d="M92 84Q95 63 111 63Q95 61 92 43Q90 61 73 63Q90 65 92 84M525 314Q527 295 542 295Q527 293 525 277Q523 294 508 295Q523 297 525 314"/>
          </svg>
          <img alt="" src="/chatty.webp" />
        </div>
        <h2>{signup ? "Say hello to Chatty." : "Stay in the loop."}</h2>
        <p>Message friends, share photos, and see who’s online in real time.</p>
      </aside>
    </main>
  );
}
