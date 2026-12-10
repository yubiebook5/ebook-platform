"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function UpdatePasswordPage() {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("Verifying your password reset link...");

  useEffect(() => {
    if (!supabase) {
      setNotice("Password recovery is unavailable because Supabase is not configured.");
      return;
    }

    let active = true;
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session && active) {
        setReady(true);
        setNotice("");
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setNotice(error.message);
      } else if (data.session) {
        setReady(true);
        setNotice("");
      } else {
        setNotice("This password reset link is invalid or has expired. Please request a new one.");
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function updatePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    if (password.length < 6) {
      setNotice("Your password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setNotice("The passwords do not match.");
      return;
    }

    setBusy(true);
    setNotice("");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setNotice(error.message);
      setBusy(false);
      return;
    }

    await supabase.auth.signOut();
    setReady(false);
    setNotice("Your password has been updated successfully. You can now sign in with your new password.");
    setBusy(false);
  }

  return (
    <main className="login-page">
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand-mark">E</span>
          <span>Book</span>
        </Link>
        <nav><Link href="/">Home</Link><Link href="/library">Library</Link></nav>
        <div className="top-actions"><Link className="button button-quiet" href="/login">Back to login</Link></div>
      </header>
      <div className="login-wrap">
        <section className="modal login-card">
          <div className="eyebrow"><span className="eyebrow-line" /> ACCOUNT RECOVERY</div>
          <h2>Set a new password</h2>
          <p>Choose a new password for your EBook account.</p>
          {ready ? (
            <form className="email-auth-form" onSubmit={updatePassword}>
              <label>
                New password
                <input type="password" autoComplete="new-password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" required />
              </label>
              <label>
                Confirm new password
                <input type="password" autoComplete="new-password" minLength={6} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter the password again" required />
              </label>
              <button type="submit" className="button button-full button-secondary" disabled={busy || !supabase}>
                {busy ? "Updating password..." : "Update password"}
              </button>
            </form>
          ) : (
            <p role="status">{notice}</p>
          )}
          {notice && ready && <p className="login-notice" role="alert">{notice}</p>}
          {!ready && <Link className="button button-quiet" href="/login">Return to login</Link>}
        </section>
      </div>
      <footer>
        <Link className="brand" href="/"><span className="brand-mark">E</span><span>Book</span></Link>
        <span>Built for curious minds. Shared by students.</span>
        <span>© {new Date().getFullYear()} Book</span>
      </footer>
    </main>
  );
}
