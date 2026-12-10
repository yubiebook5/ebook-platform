"use client";

// LOGIN AND SIGN-UP
// The forms on this page use Supabase Auth to create and sign in student accounts.

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type AuthMode = "signin" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function signInWithGoogle() {
    if (!supabase) {
      setNotice("Login is unavailable because Supabase is not configured.");
      return;
    }

    setBusy(true);
    setNotice("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/complete`,
        queryParams: { access_type: "offline", prompt: "select_account" },
      },
    });

    if (error) {
      setNotice(error.message);
      setBusy(false);
    }
  }

  async function sendPasswordReset() {
    if (!supabase) {
      setNotice("Password recovery is unavailable because Supabase is not configured.");
      return;
    }
    if (!email.trim()) {
      setNotice("Enter your email address first, then choose Forgot password.");
      return;
    }

    setBusy(true);
    setNotice("");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/update-password`,
    });

    setNotice(error
      ? error.message
      : "If an account exists for that email, a password reset link has been sent. Check your inbox.");
    setBusy(false);
  }

  async function submitEmailAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setNotice("Login is unavailable because Supabase is not configured.");
      return;
    }

    setBusy(true);
    setNotice("");

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { display_name: name.trim() },
          emailRedirectTo: `${window.location.origin}/auth/complete`,
        },
      });

      if (error) {
        setNotice(error.message);
        setBusy(false);
        return;
      }

      if (data.session?.user) {
        const { error: profileError } = await supabase
          .from("profiles")
          .upsert(
            { id: data.session.user.id, display_name: name.trim() || email.split("@")[0] },
            { onConflict: "id" }
          );
        if (profileError) {
          setNotice(`Account created, but profile setup failed: ${profileError.message}`);
          setBusy(false);
          return;
        }
        router.replace("/library");
        return;
      }

      setNotice("Account created. Check your email and confirm your address, then sign in.");
      setBusy(false);
      setMode("signin");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setNotice(error.message);
      setBusy(false);
      return;
    }

    router.replace("/library");
  }

  return (
    <main className="login-page">
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand-mark">E</span>
          <span>Book</span>
        </Link>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/library">Library</Link>
        </nav>
        <div className="top-actions">
          <Link className="button button-quiet" href="/library">Browse library</Link>
        </div>
      </header>

      <div className="login-wrap">
        <section className="modal login-card">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR STUDY COMMUNITY</div>
          <h2>Welcome to Book</h2>
          <p>College members can use their college Google account. Everyone else can create a regular account with email and password.</p>

          <div className="auth-option-heading">COLLEGE MEMBERS</div>
          <button
            type="button"
            className="button button-primary button-full google-signin-button"
            onClick={signInWithGoogle}
            disabled={busy || !supabase}
          >
            <svg aria-hidden="true" viewBox="0 0 48 48" width="20" height="20">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.91c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.4 37.98 46.98 31.9 46.98 24.55Z" />
              <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.2A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
            </svg>
            {busy ? "Please wait..." : "Continue with college Google"}
          </button>
          <p className="google-login-note">Use the Google account provided by your college.</p>

          <div className="auth-divider"><span>OR</span></div>

          <div className="auth-option-heading">EXTERNAL USERS</div>
          <div className="auth-mode-switch" role="tablist" aria-label="Email account options">
            <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "active" : ""} onClick={() => { setMode("signin"); setNotice(""); }}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "active" : ""} onClick={() => { setMode("signup"); setNotice(""); }}>Create account</button>
          </div>

          <form className="email-auth-form" onSubmit={submitEmailAuth}>
            {mode === "signup" && (
              <label>
                Your name
                <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter your name" required />
              </label>
            )}
            <label>
              Email address
              <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required />
            </label>
            <label>
              Password
              <input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === "signup" ? "Create a password (min. 6 characters)" : "Enter your password"} minLength={6} required />
            </label>
            {mode === "signin" && (
              <button type="button" className="forgot-password-link" onClick={sendPasswordReset} disabled={busy || !supabase}>
                Forgot password?
              </button>
            )}
            <button type="submit" className="button button-full button-secondary" disabled={busy || !supabase}>
              {busy ? "Please wait..." : mode === "signup" ? "Create external account" : "Sign in with email"}
            </button>
          </form>

          {notice && <p className="login-notice" role="status">{notice}</p>}
          <p className="google-login-note">By continuing, you agree to use the platform respectfully and share only learning resources you have permission to upload.</p>
        </section>
      </div>

      <footer>
        <Link className="brand" href="/">
          <span className="brand-mark">E</span>
          <span>Book</span>
        </Link>
        <span>Built for curious minds. Shared by students.</span>
        <span>© {new Date().getFullYear()} Book</span>
      </footer>
    </main>
  );
}
