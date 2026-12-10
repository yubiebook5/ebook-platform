"use client";

// STUDENT PROFILE
// Account details and the editable display name are loaded from Supabase.

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function ProfilePage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      if (!supabase) {
        setError("Profile settings are unavailable because Supabase is not configured.");
        setLoading(false);
        return;
      }
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        router.replace("/login?next=/profile");
        return;
      }
      if (!active) return;
      setEmail(user.email ?? "");
      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .maybeSingle();
      if (!active) return;
      if (profileError) {
        setError(profileError.message);
      } else {
        setDisplayName(data?.display_name?.trim() || user.user_metadata?.display_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "");
      }
      setLoading(false);
    }
    void loadProfile();
    return () => { active = false; };
  }, [router]);

  async function signOut() {
    if (!supabase) return;
    setSigningOut(true);
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      setError(signOutError.message);
      setSigningOut(false);
      return;
    }
    router.replace("/");
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    const name = displayName.trim().replace(/\s+/g, " ");
    if (name.length < 2 || name.length > 40) {
      setError("Your display name must be between 2 and 40 characters.");
      setNotice("");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.replace("/login?next=/profile");
      return;
    }
    const { error: saveError } = await supabase
      .from("profiles")
      .upsert({ id: user.id, display_name: name, updated_at: new Date().toISOString() }, { onConflict: "id" });
    if (saveError) {
      setError(saveError.message);
    } else {
      setDisplayName(name);
      setNotice("Your display name has been updated. It will appear on resources you have shared.");
    }
    setSaving(false);
  }

  return (
    <main className="profile-page">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">E</span><span>Book</span></Link>
        <nav><Link href="/">Home</Link><Link href="/catalogue">Book catalogue</Link><Link href="/library">Digital shelf</Link><Link href="/profile" aria-current="page">Profile</Link></nav>
        <div className="top-actions"><Link className="button button-quiet" href="/library">Back to library</Link></div>
      </header>
      <section className="profile-wrap">
        <div className="profile-heading">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR ACCOUNT</div>
          <h1>Your <em>profile</em></h1>
          <p>Choose the name other students see when you share study materials on the Digital Shelf.</p>
        </div>
        <section className="profile-card">
          {loading ? <p className="profile-status">Loading your profile…</p> : (
            <>
              <div className="profile-avatar" aria-hidden="true">{(displayName.trim()[0] || email[0] || "S").toUpperCase()}</div>
              <div className="profile-account">
                <span className="profile-field-label">SIGNED IN AS</span>
                <strong>{email}</strong>
              </div>
              <form onSubmit={saveProfile}>
                <label htmlFor="display-name">Display name</label>
                <input id="display-name" type="text" value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Enter the name students will see" minLength={2} maxLength={40} required />
                <small>This name appears beside “Shared by” on every resource you upload, including resources you have already shared.</small>
                {error && <p className="profile-error" role="alert">{error}</p>}
                {notice && <p className="profile-success" role="status">{notice}</p>}
                <button className="button button-primary profile-save" type="submit" disabled={saving}>{saving ? "Saving…" : "Save display name"}</button>
                <button className="button button-quiet profile-save" type="button" onClick={() => void signOut()} disabled={signingOut}>{signingOut ? "Signing out…" : "Sign out"}</button>
              </form>
            </>
          )}
          {error && loading && <p className="profile-error" role="alert">{error}</p>}
        </section>
      </section>
      <footer><Link className="brand" href="/"><span className="brand-mark">E</span><span>Book</span></Link><span>Built for curious minds. Shared by students.</span><span>© {new Date().getFullYear()} EBook</span></footer>
    </main>
  );
}
