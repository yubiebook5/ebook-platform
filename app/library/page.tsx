"use client";

// DIGITAL SHELF
// Search, category filters, sorting, uploads and upvotes live on this page.
// The subject names are kept in lib/config/subjects.ts so you don't need to
// dig through this file just to add another upload category.

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CATEGORIES, Category, Material, supabase } from "@/lib/supabase";

type User = { id: string; email?: string };

const normalizeSearch = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
function editDistance(a: string, b: string): number {
  if (Math.abs(a.length-b.length)>2) return 3;
  const row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){let diagonal=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const above=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,diagonal+(a[i-1]===b[j-1]?0:1));diagonal=above;}}
  return row[b.length];
}
// Common subject aliases: students may search "Maths" even when a resource
// was filed under a category whose official name says "Mathematics".
const SUBJECT_SEARCH_ALIASES: Record<string, string[]> = {
  maths: ["maths", "mathematics"],
  mathematics: ["maths", "mathematics"],
  caed: ["caed", "computeraidedengineeringdrawing", "engineeringdrawing"],
  crc: ["crc", "careerreadinessclass", "careerreadiness"],
  programming: ["programming", "programminginc", "cprogramming"],
  c: ["programminginc", "cprogramming"],
  ai: ["ai", "artificialintelligence"],
  ml: ["ml", "machinelearning"],
  dbms: ["dbms", "databasemanagementsystems"],
  nlp: ["nlp", "naturallanguageprocessing"],
  iot: ["iot", "internetofthings"],
};

function scoreSearch(item: Material, query: string): number {
  const title=normalizeSearch(item.title), desc=normalizeSearch(item.description??""), cat=normalizeSearch(item.category), file=normalizeSearch(item.file_name??"");
  const fields=[title,desc,cat,file], q=normalizeSearch(query);
  if(!q)return 1;
  const categoryAliases=SUBJECT_SEARCH_ALIASES[q] ?? [q];
  if(categoryAliases.some(alias=>cat.includes(alias)))return 95;
  if(title===q)return 100;if(title.startsWith(q))return 90;if(title.includes(q))return 80;if(fields.some(x=>x.includes(q)))return 65;
  const tokens=query.toLowerCase().match(/[a-z0-9]+/g)??[];
  const titleTokens=(item.title+" "+(item.file_name??"")).toLowerCase().match(/[a-z0-9]+/g)??[];
  const all=tokens.every(token=>{
    const t=normalizeSearch(token), aliases=SUBJECT_SEARCH_ALIASES[normalizeSearch(token)] ?? [t];
    return fields.some(x=>x.includes(t)) || aliases.some(alias=>cat.includes(alias)) || titleTokens.some(word=>{
      const w=normalizeSearch(word);
      return w.startsWith(t)||(t.length>=4&&editDistance(w,t)<=(t.length>=7?2:1));
    });
  });
  if(all)return 55;
  return tokens.reduce((sum,token)=>{const t=normalizeSearch(token);const best=titleTokens.reduce((s,word)=>{const w=normalizeSearch(word);if(w===t)return Math.max(s,12);if(w.startsWith(t)||t.startsWith(w))return Math.max(s,8);if(t.length>=4&&editDistance(w,t)<=(t.length>=7?2:1))return Math.max(s,5);return s;},0);return sum+best;},0);
}

const formatFileSize = (bytes: number) => bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

// Match the icon to what the subject is actually about.
function subjectVisual(subject: string) {
  const name = subject.toLowerCase();

  // More specific topics come first so, for example, Computer Vision gets an eye
  // instead of the general computer-science symbol.
  const subjectSymbols: [string[], string][] = [
    [["math", "mathemat"], "∑"],
    [["physics"], "⚛"],
    [["chemistry"], "⚗"],
    [["programming", "python", "java", "c++", "unix", "compiler"], "</>"],
    [["web", "mern"], "🌐"],
    [["artificial intelligence", "introduction to ai", "generative ai", "machine learning", "deep learning", "reinforcement learning", "human-centred ai", "explainable ai"], "🧠"],
    [["computer vision"], "👁"],
    [["data structure"], "🗂"],
    [["database", "mongodb"], "🗄"],
    [["data analytics", "data analysis", "analytics", "data visualization", "business intelligence", "business analytics", "exploratory data"], "📊"],
    [["network", "distributed systems"], "🌐"],
    [["cloud"], "☁"],
    [["security", "cryptography", "privacy"], "🔒"],
    [["blockchain"], "⛓"],
    [["electrical", "electronics", "microcontroller"], "⚡"],
    [["mechanical"], "⚙"],
    [["engineering drawing", "caed"], "📐"],
    [["operating systems", "computer organization", "digital design"], "💻"],
    [["internet of things", "iot"], "📡"],
    [["language", "english", "kannada", "communication"], "文"],
    [["constitution", "human values", "social connect", "career readiness", "crc"], "⚖"],
    [["innovation", "design thinking"], "💡"],
    [["research", "seminar", "internship", "project", "viva"], "📘"],
    [["information retrieval", "natural language", "nlp"], "💬"],
    [["time series", "statistical", "predictive"], "📈"],
    [["ui/ux", "user experience"], "✏"],
    [["biology"], "🧬"],
    [["devops"], "🛠"],
    [["pytorch"], "🔥"],
    [["parallel computing"], "🔀"],
  ];

  const match = subjectSymbols.find(([keywords]) => keywords.some((keyword) => name.includes(keyword)));
  const symbol = match?.[1] ?? "📚";

  // Keep the colour tied to the subject name, while the symbol stays meaningful.
  let hash = 0;
  for (let index = 0; index < subject.length; index += 1) {
    hash = (hash * 31 + subject.charCodeAt(index)) >>> 0;
  }
  const hue = hash % 360;

  return {
    symbol,
    style: {
      color: `hsl(${hue} 72% 62%)`,
      backgroundColor: `hsl(${hue} 72% 62% / 14%)`,
      borderColor: `hsl(${hue} 72% 62% / 32%)`,
    } as React.CSSProperties,
  };
}

const prettyCategory = (category: string) => category
  .replace("ComputerAidedEngineeringDrawing(Caed)", "Computer Aided Engineering Drawing (CAED)")
  .replace("CRC(CareerReadinessClass)", "CRC · Career Readiness Class")
  .replace("ProgrammingInC(PSC)", "Programming in C (PSC)")
  .replace(/^Mathematics$|^MATHS$/, "Maths")
  .replace(/\s+/g, " ")
  .trim();

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [contributors, setContributors] = useState<Record<string, string>>({});
  const [upvoteCounts, setUpvoteCounts] = useState<Record<string, number>>({});
  const [myUpvotes, setMyUpvotes] = useState<Set<string>>(new Set());
  const [votingMaterial, setVotingMaterial] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");
  const [activeMaterialType, setActiveMaterialType] = useState<"All" | "Notes" | "Question papers" | "Learning resources">("All");
  const categoryScrollRef = useRef<HTMLDivElement | null>(null);
  const [categoryHasMoreRight, setCategoryHasMoreRight] = useState(false);
  const [categoryHasMoreLeft, setCategoryHasMoreLeft] = useState(false);
  const updateCategoryOverflow = useCallback(() => {
    const element = categoryScrollRef.current;
    if (!element) return;
    const maxScrollLeft = Math.max(0, element.scrollWidth - element.clientWidth);
    const scrollLeft = Math.min(maxScrollLeft, Math.max(0, element.scrollLeft));
    // Ignore tiny sub-pixel/overscroll movement at either endpoint to prevent edge-fade flicker.
    setCategoryHasMoreRight(maxScrollLeft - scrollLeft > 8);
    setCategoryHasMoreLeft(scrollLeft > 8);
  }, []);

  useEffect(() => {
    const element = categoryScrollRef.current;
    if (!element) return;
    updateCategoryOverflow();
    const observer = new ResizeObserver(updateCategoryOverflow);
    observer.observe(element);
    window.addEventListener("resize", updateCategoryOverflow);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateCategoryOverflow);
    };
  }, [updateCategoryOverflow]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"upvotes" | "newest" | "oldest" | "title-asc" | "title-desc">("upvotes");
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
  const [materialType, setMaterialType] = useState<"Notes" | "Question papers" | "Learning resources">("Notes");
  const [sourceType, setSourceType] = useState<"file" | "link">("file");
  const [sourceUrl, setSourceUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const loadMaterials = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from("reading_materials")
      .select("id,title,description,category,source_type,material_type,source_url,storage_path,file_name,file_size_bytes,uploaded_by,created_at")
      .eq("is_published", true).order("created_at", { ascending: false });
    if (error) setNotice(error.message);
    else setMaterials((data ?? []) as Material[]);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ? { id: data.session.user.id, email: data.session.user.email } : null);
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? { id: session.user.id, email: session.user.email } : null);
      setAuthReady(true);
    });
    void loadMaterials();
    return () => listener.subscription.unsubscribe();
  }, [loadMaterials]);

  useEffect(() => {
    if (!supabase || materials.length === 0) {
      setContributors({});
      setUpvoteCounts({});
      setMyUpvotes(new Set());
      return;
    }
    let active = true;
    const materialIds = [...new Set(materials.map((item) => item.id))];
    const uploaderIds = [...new Set(materials.map((item) => item.uploaded_by))];
    Promise.all([
      supabase.from("profiles").select("id,display_name").in("id", uploaderIds),
      supabase.from("reading_material_upvotes").select("material_id,user_id").in("material_id", materialIds),
    ]).then(([profileResult, voteResult]) => {
      if (!active) return;
      if (profileResult.error) {
        setNotice("Could not load contributor names.");
      } else {
        const names: Record<string, string> = {};
        for (const profile of profileResult.data ?? []) {
          names[profile.id] = profile.display_name?.trim() || "Student contributor";
        }
        setContributors(names);
      }
      if (voteResult.error) {
        setNotice("Could not load resource upvotes.");
      } else {
        const counts: Record<string, number> = {};
        const mine = new Set<string>();
        for (const vote of voteResult.data ?? []) {
          counts[vote.material_id] = (counts[vote.material_id] ?? 0) + 1;
          if (user?.id === vote.user_id) mine.add(vote.material_id);
        }
        setUpvoteCounts(counts);
        setMyUpvotes(mine);
      }
    });
    return () => { active = false; };
  }, [materials, user?.id]);

  async function toggleUpvote(item: Material) {
    if (!supabase) return;
    if (!user) {
      window.location.href = "/login";
      return;
    }
    if (votingMaterial === item.id) return;
    const alreadyUpvoted = myUpvotes.has(item.id);
    setVotingMaterial(item.id);
    try {
      const result = alreadyUpvoted
        ? await supabase.from("reading_material_upvotes").delete().eq("material_id", item.id).eq("user_id", user.id)
        : await supabase.from("reading_material_upvotes").insert({ material_id: item.id, user_id: user.id });
      if (result.error) throw result.error;
      setMyUpvotes((current) => {
        const next = new Set(current);
        if (alreadyUpvoted) next.delete(item.id);
        else next.add(item.id);
        return next;
      });
      setUpvoteCounts((current) => ({
        ...current,
        [item.id]: Math.max(0, (current[item.id] ?? 0) + (alreadyUpvoted ? -1 : 1)),
      }));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not update your upvote.");
    } finally {
      setVotingMaterial(null);
    }
  }

  const visibleMaterials = useMemo(() => {
    const query = search.trim();
    return materials
      .filter(item => (activeCategory === "All" || item.category === activeCategory || (activeCategory === "Maths" && ["Mathematics", "MATHS"].includes(item.category))) && (activeMaterialType === "All" || (activeMaterialType === "Notes" ? (!item.material_type || item.material_type === "PDF" || item.material_type === "Notes") : item.material_type === activeMaterialType)))
      .map(item => ({ item, score: query ? scoreSearch(item, query) : 1 }))
      .filter(result => result.score > 0)
      .sort((a, b) => {
        const dateA = new Date(a.item.created_at).getTime();
        const dateB = new Date(b.item.created_at).getTime();
        if (sortBy === "upvotes") return (upvoteCounts[b.item.id] ?? 0) - (upvoteCounts[a.item.id] ?? 0) || dateB - dateA;
        if (sortBy === "newest") return dateB - dateA;
        if (sortBy === "oldest") return dateA - dateB;
        if (sortBy === "title-asc") return a.item.title.localeCompare(b.item.title);
        return b.item.title.localeCompare(a.item.title);
      })
      .map(result => result.item);
  }, [materials, activeCategory, activeMaterialType, search, upvoteCounts, sortBy]);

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
        title: title.trim(), description: description.trim() || null, category, material_type: materialType,
        source_type: sourceType, source_url: sourceType === "link" ? sourceUrl.trim() : null,
        storage_path: storagePath, file_name: file?.name ?? null,
        mime_type: file?.type || null, file_size_bytes: file?.size ?? null,
        uploaded_by: user.id, is_published: true,
      });
      if (error) {
        if (storagePath) await supabase.storage.from("study-materials").remove([storagePath]);
        throw error;
      }
      setTitle(""); setDescription(""); setSourceUrl(""); setFile(null); setMaterialType("Notes"); setUploadOpen(false);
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
    <main data-auth-open={authOpen}>
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">E</span><span>Book</span></a>
        <nav><a href="/">Home</a><a href="/catalogue">Book catalogue</a><a href="/library" aria-current="page">Digital shelf</a><a href="/profile">Profile</a></nav>
        <div className="top-actions">
          {user ? <button className="button button-primary" onClick={() => setUploadOpen(true)}>＋ Share material</button>
            : authReady ? <><a className="button button-quiet" href="/login">Log in</a><a className="button button-primary" href="/login">Join EBook</a></> : null}
        </div>
      </header>

<section className="library-section" id="library">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE COMMUNITY SHELF</div><h2>Explore the <em>digital shelf</em></h2></div><p>Browse what’s been shared, or add something that helped you along the way.</p><Link className="button button-quiet" href="/catalogue">Looking for a physical book? Check availability ↗</Link></div>
        <div className="resource-subtopics" role="group" aria-label="Filter resources by type"><button className={activeMaterialType === "All" ? "active" : ""} onClick={() => setActiveMaterialType("All")}>All</button><button className={activeMaterialType === "Notes" ? "active" : ""} onClick={() => setActiveMaterialType("Notes")}>Notes</button><button className={activeMaterialType === "Question papers" ? "active" : ""} onClick={() => setActiveMaterialType("Question papers")}>Questions</button><button className={activeMaterialType === "Learning resources" ? "active" : ""} onClick={() => setActiveMaterialType("Learning resources")}>Resources</button></div><div className="library-toolbar"><div ref={categoryScrollRef} onScroll={updateCategoryOverflow} className={`category-scroll${categoryHasMoreRight ? " has-more-right" : ""}${categoryHasMoreLeft ? " has-more-left" : ""}`}><button className={activeCategory === "All" ? "category active" : "category"} onClick={() => setActiveCategory("All")}>All resources</button>{CATEGORIES.map((item) => <button key={item} className={activeCategory === item ? "category active" : "category"} onClick={() => setActiveCategory(item)}>{prettyCategory(item)}</button>)}</div></div>
        <div className="results-line"><span className="results-count">{visibleMaterials.length} {visibleMaterials.length === 1 ? "resource" : "resources"}</span><label className="search-box results-search"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search resources..." /></label><label className="sort-control"><span>Sort by</span><select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}><option value="upvotes">Most upvoted</option><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="title-asc">Title A–Z</option><option value="title-desc">Title Z–A</option></select></label></div>
        {visibleMaterials.length ? <div className="resource-grid">{visibleMaterials.map((item) => <article className="resource-card" key={item.id}><div className="resource-top"><span className="resource-type">{item.source_type === "file" ? "↧ FILE" : "↗ LINK"}</span><span className="resource-date">{new Date(item.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}</span></div><div className="resource-icon" style={subjectVisual(item.category).style} aria-label={prettyCategory(item.category)}>{subjectVisual(item.category).symbol}</div><div className="resource-meta"><span className="resource-category">{prettyCategory(item.category)}</span><span className="resource-material-type">{!item.material_type || item.material_type === "PDF" ? "Notes" : item.material_type}</span><span className="resource-format">{item.source_type === "link" ? "LINK" : (item.file_name?.split(".").pop() || "FILE").toUpperCase()}</span>{item.file_size_bytes ? <span className="resource-size">{formatFileSize(item.file_size_bytes)}</span> : null}</div><div className="resource-contributor"><span>Shared by</span><strong>{contributors[item.uploaded_by] || "Student contributor"}</strong></div><h3>{item.title}</h3><p>{item.description || "A resource shared by the EBook student community."}</p><div className="resource-card-actions"><button className="resource-open" onClick={() => void openMaterial(item)}>{item.source_type === "file" ? "Open material" : "Visit resource"} <span>↗</span></button><button className={`resource-upvote${myUpvotes.has(item.id) ? " is-upvoted" : ""}`} aria-pressed={myUpvotes.has(item.id)} title={user ? (myUpvotes.has(item.id) ? "Remove your upvote" : "Upvote this resource") : "Sign in to upvote"} disabled={votingMaterial === item.id} onClick={() => void toggleUpvote(item)}><span className="resource-upvote-arrow" aria-hidden="true">▲</span><span className="resource-upvote-count">{upvoteCounts[item.id] ?? 0}</span><span className="resource-upvote-label">{myUpvotes.has(item.id) ? "Remove upvote" : "Upvote"}</span></button></div></article>)}</div>
          : <div className="empty-state"><div className="empty-icon">⌕</div><h3>No resources just yet</h3><p>{search || activeCategory !== "All" ? "Try another search or category." : "The shelf is ready for its first contribution."}</p>{user && <button className="button button-primary" onClick={() => setUploadOpen(true)}>Share the first resource</button>}</div>}
      </section>

<footer><a className="brand" href="#"><span className="brand-mark">E</span><span>EBook</span></a><span>Built for curious minds. Shared by students.</span><span>© {new Date().getFullYear()} EBook</span></footer>

      {notice && <div className="toast" role="status"><span>{notice}</span><button onClick={() => setNotice("")}>×</button></div>}

{uploadOpen && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setUploadOpen(false); }}><section className="modal upload-modal"><button className="modal-close" onClick={() => setUploadOpen(false)}>×</button><div className="eyebrow"><span className="eyebrow-line" /> ADD TO THE COMMUNITY SHELF</div><h2>Share what <em>you know</em></h2><p>Upload a study file or share a useful link. All fields are reviewed by you before publishing.</p><form onSubmit={handleUpload}><label>Resource title<input required minLength={2} maxLength={180} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Unit 2 — Thermodynamics Notes" /></label><label>Short description<textarea rows={3} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What will another student find useful?" /></label><label>Resource type<select value={materialType} onChange={(e) => setMaterialType(e.target.value as "Notes" | "Question papers" | "Learning resources")}><option value="Notes">Notes</option><option value="Question papers">Questions</option><option value="Learning resources">Resources</option></select></label><label>Study category<select value={category} onChange={(e) => setCategory(e.target.value as Category)}>{CATEGORIES.map((c) => <option key={c} value={c}>{prettyCategory(c)}</option>)}</select></label><div className="source-toggle"><button type="button" className={sourceType === "file" ? "selected" : ""} onClick={() => setSourceType("file")}>Upload a file</button><button type="button" className={sourceType === "link" ? "selected" : ""} onClick={() => setSourceType("link")}>Share a link</button></div>{sourceType === "file" ? <label className="file-picker">Choose a study file<input type="file" accept=".pdf,.epub,.txt,.doc,.docx,application/pdf,application/epub+zip,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required /> <small>{file ? file.name : "PDF, EPUB, TXT, DOC or DOCX · Max 50 MB"}</small></label> : <label>Resource URL<input type="url" required value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://..." /></label>}<button className="button button-primary button-full" disabled={busy}>{busy ? "Sharing..." : "Publish resource ↗"}</button></form></section></div>}
    </main>
  );
}