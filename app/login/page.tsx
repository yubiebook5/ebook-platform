"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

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

  return (
    <main className="login-page">
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand-mark">E</span>
          <span>Book<span className="brand-dot">.</span></span>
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
          <h2>Welcome to Book.</h2>
          <p>Sign in with your Google account to upload notes, share resources and manage your library activity.</p>

          <button
            type="button"
            className="button button-primary button-full google-signin-button"
            onClick={signInWithGoogle}
            disabled={busy || !supabase}
          >
            <svg aria-hidden="true" viewBox="0 0 48 48" width="20" height="20">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.91c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.4 37.98 46.98 31.9 46.98 24.55Z" />
              <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.2A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z" transform="translate(0 0)" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
            </svg>
            {busy ? "Redirecting to Google..." : "Continue with Google"}
          </button>

          {notice && <p className="login-notice" role="alert">{notice}</p>}
          <p className="google-login-note">Use your Google account. No separate Book password is needed.</p>
        </section>
      </div>

      <footer>
        <Link className="brand" href="/">
          <span className="brand-mark">E</span>
          <span>Book<span className="brand-dot">.</span></span>
        </Link>
        <span>Built for curious minds. Shared by students.</span>
        <span>© {new Date().getFullYear()} Book</span>
      </footer>
    </main>
  );
}
