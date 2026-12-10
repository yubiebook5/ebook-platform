"use client";

// STUDENT PROFILE
// Account details and the editable display name are loaded from Supabase.

import { FormEvent, useCallback, useEffect, useState } from "react";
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
  const [uploads, setUploads] = useState<Array<{ id: string; title: string; file_name: string | null; source_type: "file" | "link"; storage_path: string | null; created_at: string }>>([]);
  const [uploadsLoading, setUploadsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState("");
  const [uploadError, setUploadError] = useState("");

  const loadUploads = useCallback(async (userId: string) => {
    if (!supabase) return;
    setUploadsLoading(true);
    const { data, error: uploadsError } = await supabase
      .from("reading_materials")
      .select("id,title,file_name,source_type,storage_path,created_at")
      .eq("uploaded_by", userId)
      .order("created_at", { ascending: false });
    if (uploadsError) {
      setUploadError(uploadsError.message);
    } else {
      setUploads((data ?? []) as typeof uploads);
      setUploadError("");
    }
    setUploadsLoading(false);
  }, []);

  async function deleteUpload(item: (typeof uploads)[number]) {
    if (!supabase) return;
    const confirmed = window.confirm(`Delete "${item.title}"? This will remove it from the Digital Shelf and cannot be undone.`);
    if (!confirmed) return;

    setDeletingId(item.id);
    setUploadError("");
    setUploadNotice("");
    try {
      let cleanupNotice = "";
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login?next=/profile");
        return;
      }
      // The database ownership filter and RLS policy prevent deleting another
      // student's record, even if a request is manually altered.
      const { data: deletedRows, error: deleteError } = await supabase
        .from("reading_materials")
        .delete()
        .eq("id", item.id)
        .eq("uploaded_by", user.id)
        .select("id");
      if (deleteError) throw deleteError;
      if (!deletedRows?.length) throw new Error("This upload could not be deleted. It may no longer belong to your account.");

      // Uploaded file paths are namespaced by the authenticated user's ID.
      // Links have no Storage object to remove.
      if (item.source_type === "file" && item.storage_path) {
        if (!item.storage_path.startsWith(user.id + "/")) {
          cleanupNotice = "The document was removed from the Digital Shelf, but its stored file could not be safely matched for cleanup.";
        } else {
          const { error: storageError } = await supabase.storage.from("study-materials").remove([item.storage_path]);
          if (storageError) {
            cleanupNotice = "The document was removed from the Digital Shelf, but its stored file could not be deleted. Please contact the librarian.";
          }
        }
      }
      setUploads((current) => current.filter((upload) => upload.id !== item.id));
      setUploadNotice(cleanupNotice || "Your upload has been deleted.");
    } catch (deleteFailure) {
      setUploadError(deleteFailure instanceof Error ? deleteFailure.message : "Could not delete this upload. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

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
      void loadUploads(user.id);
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
  }, [router, loadUploads]);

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
        <section className="profile-uploads" aria-labelledby="my-uploads-heading">
          <div className="profile-uploads-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> YOUR CONTRIBUTIONS</div>
              <h2 id="my-uploads-heading">My <em>uploads</em></h2>
              <p>Manage the study materials you have shared with the community.</p>
            </div>
            <span className="profile-upload-count">{uploads.length} {uploads.length === 1 ? "document" : "documents"}</span>
          </div>
          {uploadError && <p className="profile-error" role="alert">{uploadError}</p>}
          {uploadNotice && <p className="profile-success" role="status">{uploadNotice}</p>}
          {uploadsLoading ? <p className="profile-status">Loading your uploads…</p> : uploads.length ? (
            <div className="profile-upload-list">
              {uploads.map((item) => (
                <article className="profile-upload-item" key={item.id}>
                  <div className="profile-upload-icon" aria-hidden="true">{item.source_type === "file" ? "↧" : "↗"}</div>
                  <div className="profile-upload-details">
                    <strong>{item.title}</strong>
                    <span>{item.file_name || (item.source_type === "link" ? "Shared link" : "Uploaded file")} · {new Date(item.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </div>
                  <button className="profile-delete-button" type="button" onClick={() => void deleteUpload(item)} disabled={deletingId === item.id} aria-label={`Delete ${item.title}`}>
                    {deletingId === item.id ? "Deleting…" : "Delete"}
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="profile-uploads-empty">
              <span aria-hidden="true">▤</span>
              <strong>You haven’t shared anything yet</strong>
              <p>When you upload study material, it will appear here so you can manage it.</p>
              <Link className="button button-primary" href="/library">Share a resource</Link>
            </div>
          )}
        </section>
      </section>
      <footer><Link className="brand" href="/"><span className="brand-mark">E</span><span>Book</span></Link><span>Built for curious minds. Shared by students.</span><span>© {new Date().getFullYear()} EBook</span></footer>
    </main>
  );
}
