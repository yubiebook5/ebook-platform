"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { CATEGORIES, Category, Material, supabase } from "@/lib/supabase";

type User = { id: string; email?: string };

const normalizeSearch = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
function editDistance(a: string, b: string): number {
  if (Math.abs(a.length-b.length)>2) return 3;
  const row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){let diagonal=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const above=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,diagonal+(a[i-1]===b[j-1]?0:1));diagonal=above;}}
  return row[b.length];
}
function scoreSearch(item: Material, query: string): number {
  const title=normalizeSearch(item.title), desc=normalizeSearch(item.description??""), cat=normalizeSearch(item.category), file=normalizeSearch(item.file_name??"");
  const fields=[title,desc,cat,file], q=normalizeSearch(query);
  if(!q)return 1;if(title===q)return 100;if(title.startsWith(q))return 90;if(title.includes(q))return 80;if(fields.some(x=>x.includes(q)))return 65;
  const tokens=query.toLowerCase().match(/[a-z0-9]+/g)??[];
  const titleTokens=(item.title+" "+(item.file_name??"")).toLowerCase().match(/[a-z0-9]+/g)??[];
  const all=tokens.every(token=>{const t=normalizeSearch(token);return fields.some(x=>x.includes(t))||titleTokens.some(word=>{const w=normalizeSearch(word);return w.startsWith(t)||(t.length>=4&&editDistance(w,t)<=(t.length>=7?2:1));});});
  if(all)return 55;
  return tokens.reduce((sum,token)=>{const t=normalizeSearch(token);const best=titleTokens.reduce((s,word)=>{const w=normalizeSearch(word);if(w===t)return Math.max(s,12);if(w.startsWith(t)||t.startsWith(w))return Math.max(s,8);if(t.length>=4&&editDistance(w,t)<=(t.length>=7?2:1))return Math.max(s,5);return s;},0);return sum+best;},0);
}

const prettyCategory = (category: string) => category
  .replace("ComputerAidedEngineeringDrawing(Caed)", "Computer Aided Engineering Drawing (CAED)")
  .replace("CRC(CareerReadinessClass)", "CRC · Career Readiness Class")
  .replace("ProgrammingInC(PSC)", "Programming in C (PSC)")
  .replace(/([a-z])([A-Z])/g, "$1 $2");

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");
  const [search, setSearch] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("Maths");
  const [sourceType, setSourceType] = useState<"file" | "link">("file");
  const [sourceUrl, setSourceUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const loadMaterials = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from("reading_materials")
      .select("id,title,description,category,source_type,source_url,storage_path,file_name,uploaded_by,created_at")
      .eq("is_published", true).order("created_at", { ascending: false });
    if (error) setNotice(error.message);
    else setMaterials((data ?? []) as Material[]);
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem("ebook-theme");
    const initial = saved === "dark" ? "dark" : "light";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("ebook-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ? { id: data.session.user.id, email: data.session.user.email } : null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? { id: session.user.id, email: session.user.email } : null);
    });
    void loadMaterials();
    return () => listener.subscription.unsubscribe();
  }, [loadMaterials]);

  const visibleMaterials = useMemo(() => {
    const query = search.trim();
    return materials.filter(item => activeCategory === "All" || item.category === activeCategory)
      .map(item => ({ item, score: query ? scoreSearch(item, query) : 1 }))
      .filter(result => result.score > 0)
      .sort((a,b) => query ? b.score-a.score || new Date(b.item.created_at).getTime()-new Date(a.item.created_at).getTime() : new Date(b.item.created_at).getTime()-new Date(a.item.created_at).getTime())
      .map(result => result.item);
  }, [materials, activeCategory, search]);

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setNotice("");
    try {
      if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { display_name: displayName } } });
        if (error) throw error;
        if (data.user) {
          await supabase.from("profiles").upsert({ id: data.user.id, display_name: displayName || email.split("@")[0] });
        }
        setNotice("Account created. Check your email if confirmation is enabled, then sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setAuthOpen(false); setNotice("You’re signed in. You can now share study material.");
      }
    } catch (error) { setNotice(error instanceof Error ? error.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setNotice("You’ve signed out.");
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !user) { setNotice("Please sign in before uploading."); return; }
    setBusy(true); setNotice("");
    let storagePath: string | null = null;
    try {
      if (sourceType === "file") {
        if (!file) throw new Error("Choose a PDF, EPUB, TXT, DOC, or DOCX file.");
        if (file.size > 50 * 1024 * 1024) throw new Error("File must be 50 MB or smaller.");
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        storagePath = user.id + "/" + Date.now() + "-" + safeName;
        const { error: storageError } = await supabase.storage.from("study-materials").upload(storagePath, file, { contentType: file.type || "application/octet-stream", upsert: false });
        if (storageError) throw storageError;
      } else {
        try { const parsed = new URL(sourceUrl); if (!["http:", "https:"].includes(parsed.protocol)) throw new Error(); }
        catch { throw new Error("Enter a valid http or https link."); }
      }
      const { error } = await supabase.from("reading_materials").insert({
        title: title.trim(), description: description.trim() || null, category,
        source_type: sourceType, source_url: sourceType === "link" ? sourceUrl.trim() : null,
        storage_path: storagePath, file_name: file?.name ?? null,
        mime_type: file?.type || null, file_size_bytes: file?.size ?? null,
        uploaded_by: user.id, is_published: true,
      });
      if (error) {
        if (storagePath) await supabase.storage.from("study-materials").remove([storagePath]);
        throw error;
      }
      setTitle(""); setDescription(""); setSourceUrl(""); setFile(null); setUploadOpen(false);
      setNotice("Your material is now in the library. Thanks for sharing!");
      await loadMaterials();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Upload failed."); }
    finally { setBusy(false); }
  }

  async function openMaterial(item: Material) {
    if (!supabase) return;
    if (item.source_type === "link" && item.source_url) { window.open(item.source_url, "_blank", "noopener,noreferrer"); return; }
    if (!item.storage_path) return;
    const { data } = supabase.storage.from("study-materials").getPublicUrl(item.storage_path);
    if (!data.publicUrl) {
      setNotice("Could not create a link for this file. Please try again.");
      return;
    }
    window.open(data.publicUrl, "_blank", "noopener,noreferrer");
  }

  if (!supabase) return <main className="setup"><div className="setup-card"><span className="brand-mark">E</span><h1>Connect your library</h1><p>Add your Supabase project URL and publishable key to the Vercel environment variables.</p><code>NEXT_PUBLIC_SUPABASE_URL</code><code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code></div></main>;

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">E</span><span>EBook<span className="brand-dot">.</span></span></a>
        <nav><a href="#library">Library</a><a href="#about">About</a></nav>
        <div className="top-actions"><button className="button button-quiet theme-toggle" onClick={() => setTheme(current => current === "light" ? "dark" : "light")} aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}>{theme === "light" ? "☾ Dark" : "☀ Light"}</button>
          {user ? <><span className="user-email">{user.email}</span><button className="button button-quiet" onClick={signOut}>Sign out</button><button className="button button-primary" onClick={() => setUploadOpen(true)}>＋ Share material</button></>
            : <><button className="button button-quiet" onClick={() => { setAuthMode("login"); setAuthOpen(true); }}>Log in</button><button className="button button-primary" onClick={() => { setAuthMode("signup"); setAuthOpen(true); }}>Join EBook</button></>}
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line" /> THE STUDENT KNOWLEDGE EXCHANGE</div>
          <h1>Good notes.<br/><em>Better together.</em></h1>
          <p>A shared shelf for the resources that make learning click. Find notes, books, and study material shared by fellow students.</p>
          <div className="hero-actions"><a className="button button-primary button-large" href="#library">Explore the library <span>↗</span></a><span className="hero-note">Free to read · Made by students</span></div>
        </div>
        <div className="hero-art" aria-label="Illustration of books and study notes"><div className="sun-disc" /><div className="book book-back"><span>FIELD<br/>NOTES</span></div><div className="book book-mid"><span>IDEAS<br/>IN MOTION</span></div><div className="book book-front"><span>LEARN<br/>TOGETHER</span></div><div className="paper-note"><span className="paper-kicker">A LITTLE REMINDER</span><b>Curiosity<br/>looks good<br/>on you.</b><span className="paper-star">✳</span></div><div className="art-spark">✳</div></div>
      </section>

      <section className="stats-strip"><div><strong>{materials.length.toString().padStart(2,"0")}</strong><span>Shared resources</span></div><div><strong>08</strong><span>Study categories</span></div><div><strong>∞</strong><span>Things to learn</span></div><div className="stats-note">A better library is one share away.</div></section>

      <section className="library-section" id="library">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE COMMUNITY SHELF</div><h2>Find your <em>next aha.</em></h2></div><p>Browse what’s been shared, or add something that helped you along the way.</p></div>
        <div className="library-toolbar"><div className="category-scroll"><button className={activeCategory === "All" ? "category active" : "category"} onClick={() => setActiveCategory("All")}>All resources</button>{CATEGORIES.map((item) => <button key={item} className={activeCategory === item ? "category active" : "category"} onClick={() => setActiveCategory(item)}>{prettyCategory(item)}</button>)}</div><label className="search-box"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title, topic, category..." /></label></div>
        <div className="results-line"><span>{visibleMaterials.length} {visibleMaterials.length === 1 ? "resource" : "resources"}{search.trim() ? " · best matches" : ""}</span><span>{search.trim() ? "Relevance ↘" : "Newest first ↘"}</span></div>
        {visibleMaterials.length ? <div className="resource-grid">{visibleMaterials.map((item) => <article className="resource-card" key={item.id}><div className="resource-top"><span className="resource-type">{item.source_type === "file" ? "↧ FILE" : "↗ LINK"}</span><span className="resource-date">{new Date(item.created_at).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}</span></div><div className="resource-icon">{item.category === "Maths" ? "∑" : item.category === "Physics" ? "◉" : item.category.includes("Programming") ? "</>" : item.category.includes("Electrical") ? "ϟ" : item.category.includes("Mechanical") ? "⚙" : item.category.includes("CRC") ? "✳" : item.category.includes("ComputerAided") ? "⌘" : "✦"}</div><span className="resource-category">{prettyCategory(item.category)}</span><h3>{item.title}</h3><p>{item.description || "A resource shared by the EBook student community."}</p><button className="resource-open" onClick={() => void openMaterial(item)}>{item.source_type === "file" ? "Open material" : "Visit resource"} <span>↗</span></button></article>)}</div>
          : <div className="empty-state"><div className="empty-icon">⌕</div><h3>No resources just yet</h3><p>{search || activeCategory !== "All" ? "Try another search or category." : "The shelf is ready for its first contribution."}</p>{user && <button className="button button-primary" onClick={() => setUploadOpen(true)}>Share the first resource</button>}</div>}
      </section>

      <section className="join-banner" id="about"><div><div className="eyebrow"><span className="eyebrow-line" /> KNOWLEDGE GROWS WHEN SHARED</div><h2>Have something<br/><em>worth passing on?</em></h2><p>Your class notes might be someone else’s breakthrough.</p></div><button className="button button-light button-large" onClick={() => user ? setUploadOpen(true) : (setAuthMode("signup"),setAuthOpen(true))}>Share a resource <span>↗</span></button></section>
      <footer><a className="brand" href="#"><span className="brand-mark">E</span><span>EBook<span className="brand-dot">.</span></span></a><span>Built for curious minds. Shared by students.</span><span>© {new Date().getFullYear()} EBook</span></footer>

      {notice && <div className="toast" role="status"><span>{notice}</span><button onClick={() => setNotice("")}>×</button></div>}

      {authOpen && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setAuthOpen(false); }}><section className="modal"><button className="modal-close" onClick={() => setAuthOpen(false)}>×</button><div className="eyebrow"><span className="eyebrow-line" /> YOUR STUDY COMMUNITY</div><h2>{authMode === "login" ? "Welcome back." : "Make room to learn."}</h2><p>{authMode === "login" ? "Sign in to share resources with the community." : "Create an account to upload notes and useful links."}</p><form onSubmit={handleAuth}>{authMode === "signup" && <label>Your name<input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="How should we call you?" /></label>}<label>Email address<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label><label>Password<input type="password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /></label><button className="button button-primary button-full" disabled={busy}>{busy ? "Please wait..." : authMode === "login" ? "Log in" : "Create account"}</button></form><div className="modal-switch">{authMode === "login" ? "New to EBook?" : "Already have an account?"} <button onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}>{authMode === "login" ? "Create an account" : "Log in"}</button></div></section></div>}

      {uploadOpen && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setUploadOpen(false); }}><section className="modal upload-modal"><button className="modal-close" onClick={() => setUploadOpen(false)}>×</button><div className="eyebrow"><span className="eyebrow-line" /> ADD TO THE COMMUNITY SHELF</div><h2>Share what <em>you know.</em></h2><p>Upload a study file or share a useful link. All fields are reviewed by you before publishing.</p><form onSubmit={handleUpload}><label>Resource title<input required minLength={2} maxLength={180} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Unit 2 — Thermodynamics Notes" /></label><label>Short description<textarea rows={3} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What will another student find useful?" /></label><label>Study category<select value={category} onChange={(e) => setCategory(e.target.value as Category)}>{CATEGORIES.map((c) => <option key={c} value={c}>{prettyCategory(c)}</option>)}</select></label><div className="source-toggle"><button type="button" className={sourceType === "file" ? "selected" : ""} onClick={() => setSourceType("file")}>Upload a file</button><button type="button" className={sourceType === "link" ? "selected" : ""} onClick={() => setSourceType("link")}>Share a link</button></div>{sourceType === "file" ? <label className="file-picker">Choose a study file<input type="file" accept=".pdf,.epub,.txt,.doc,.docx,application/pdf,application/epub+zip,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required /> <small>{file ? file.name : "PDF, EPUB, TXT, DOC or DOCX · Max 50 MB"}</small></label> : <label>Resource URL<input type="url" required value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://..." /></label>}<button className="button button-primary button-full" disabled={busy}>{busy ? "Sharing..." : "Publish resource ↗"}</button></form></section></div>}
    </main>
  );
}