"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Book = {
  id: string; title: string; author: string | null; isbn: string | null;
  edition: string | null; subject: string | null; description: string | null;
  shelf_location: string | null; total_copies: number; available_copies: number;
};
type Reservation = { id: string; book_id: string; status: string; created_at: string; };
type Loan = { id: string; book_id: string; issued_at: string; due_at: string; returned_at: string | null; };

export default function CataloguePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const savedTheme = localStorage.getItem("ebook-theme") === "dark" ? "dark" : "light";
    setTheme(savedTheme);
    document.documentElement.dataset.theme = savedTheme;
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("ebook-theme", nextTheme);
  }

  const loadBooks = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from("library_books")
      .select("id,title,author,isbn,edition,subject,description,shelf_location,total_copies,available_copies")
      .order("title");
    if (error) setNotice(error.message);
    else setBooks((data ?? []) as Book[]);
    setLoading(false);
  }, []);

  const loadMyActivity = useCallback(async (id: string) => {
    if (!supabase) return;
    const [r, l] = await Promise.all([
      supabase.from("book_reservations").select("id,book_id,status,created_at").eq("student_id", id).order("created_at", { ascending: false }),
      supabase.from("library_loans").select("id,book_id,issued_at,due_at,returned_at").eq("student_id", id).order("issued_at", { ascending: false }),
    ]);
    if (r.error) setNotice(r.error.message); else setReservations((r.data ?? []) as Reservation[]);
    if (l.error) setNotice(l.error.message); else setLoans((l.data ?? []) as Loan[]);
  }, []);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    void loadBooks();
    supabase.auth.getSession().then(({ data }) => {
      const id = data.session?.user.id ?? null;
      setUserId(id);
      if (id) void loadMyActivity(id);
    });
    const { data: auth } = supabase.auth.onAuthStateChange((_event, session) => {
      const id = session?.user.id ?? null;
      setUserId(id);
      if (id) void loadMyActivity(id); else { setReservations([]); setLoans([]); }
    });
    const channel = supabase.channel("physical-library-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "library_books" }, () => void loadBooks())
      .subscribe();
    return () => { auth.subscription.unsubscribe(); void supabase?.removeChannel(channel); };
  }, [loadBooks, loadMyActivity]);

  const subjects = useMemo(() => ["All", ...Array.from(new Set(books.map(b => b.subject).filter((x): x is string => !!x))).sort()], [books]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter(b => (subject === "All" || b.subject === subject) &&
      (!q || [b.title,b.author,b.subject,b.isbn,b.edition].some(x => x?.toLowerCase().includes(q))));
  }, [books, search, subject]);

  async function reserve(book: Book) {
    if (!supabase) return;
    if (!userId) { window.location.href = "/login"; return; }
    setBusyId(book.id); setNotice("");
    const { error } = await supabase.from("book_reservations").insert({ book_id: book.id, student_id: userId });
    if (error) setNotice(error.code === "23505" ? "You already have an active reservation for this book." : error.message);
    else { setNotice("Reservation request submitted. Check My activity for its status."); await loadMyActivity(userId); }
    setBusyId("");
  }

  async function cancelReservation(id: string) {
    if (!supabase || !userId) return;
    setBusyId(id);
    const { error } = await supabase.from("book_reservations").update({ status: "cancelled", updated_at: new Date().toISOString() }).eq("id", id).eq("student_id", userId);
    if (error) setNotice(error.message); else { setNotice("Reservation cancelled."); await loadMyActivity(userId); }
    setBusyId("");
  }

  const bookName = (id: string) => books.find(b => b.id === id)?.title ?? "Library book";

  return <main className="catalogue-page">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">E</span><span>BMS EBook<span className="brand-dot">.</span></span></Link><nav><Link href="/">Home</Link><Link href="/library">Digital shelf</Link><Link href="/catalogue">Book catalogue</Link><Link href="/librarian">Staff console</Link></nav><div className="top-actions"><button className="button button-quiet theme-toggle" onClick={toggleTheme}>{theme === "light" ? "☾ Dark" : "☀ Light"}</button><Link className="button button-quiet" href="/login">Log in</Link><Link className="button button-primary" href="/library">Explore e-books ↗</Link></div></header>
    <section className="catalogue-hero"><div className="eyebrow"><span className="eyebrow-line"/> COLLEGE LIBRARY · LIVE CATALOGUE</div><h1>Find the book.<br/><em>Skip the wasted trip.</em></h1><p>Check the catalogue before visiting the library. See how many copies are available, where to find them, and request a reservation online.</p><div className="catalogue-proof"><span>↻ Availability updates live</span><span>◷ Check anytime</span><span>⌖ Shelf locations</span></div></section>
    <section className="catalogue-content">
      <div className="catalogue-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> PHYSICAL BOOKS</div><h2>Library <em>catalogue.</em></h2></div><span className="catalogue-count">{books.length} {books.length === 1 ? "book" : "books"} listed</span></div>
      <div className="catalogue-filters"><label className="search-box"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search title, author, ISBN..."/></label><select value={subject} onChange={e=>setSubject(e.target.value)}>{subjects.map(s=><option key={s}>{s}</option>)}</select></div>
      {loading ? <div className="empty-state">Loading catalogue…</div> : filtered.length ? <div className="physical-book-grid">{filtered.map(book=>{
        const active = reservations.find(r=>r.book_id===book.id && ["pending","approved"].includes(r.status));
        const status = book.available_copies === 0 ? "issued" : book.available_copies < book.total_copies ? "limited" : "available";
        return <article className="physical-book-card" key={book.id}><div className="physical-book-top"><span className={"availability "+status}>{status==="available"?"Available":status==="limited"?"Limited copies":"Currently issued"}</span><span className="book-subject">{book.subject || "General"}</span></div><div className="physical-book-symbol">▤</div><h3>{book.title}</h3><p className="book-author">{book.author || "Author not listed"}{book.edition ? " · "+book.edition : ""}</p>{book.description&&<p className="book-description">{book.description}</p>}<div className="book-facts"><span><b>{book.available_copies}/{book.total_copies}</b> copies available</span>{book.shelf_location&&<span>⌖ {book.shelf_location}</span>}</div>{active?<button className="button button-quiet button-full" disabled>Reservation {active.status}</button>:<button className="button button-primary button-full" disabled={busyId===book.id} onClick={()=>void reserve(book)}>{busyId===book.id?"Requesting…":"Request a reservation ↗"}</button>}</article>;
      })}</div> : <div className="empty-state"><div className="empty-icon">⌕</div><h3>{books.length?"No matching books":"The catalogue is being prepared"}</h3><p>{books.length?"Try another title, author or subject.":"The physical book catalogue will appear here once the library team adds its collection."}</p></div>}
    </section>
    {userId&&<section className="my-library-activity"><div className="eyebrow"><span className="eyebrow-line"/> YOUR LIBRARY ACCOUNT</div><h2>My <em>activity.</em></h2><div className="activity-columns"><div><h3>Reservation requests</h3>{reservations.length?reservations.map(r=><div className="activity-row" key={r.id}><span>{bookName(r.book_id)}</span><span className={"activity-status "+r.status}>{r.status}</span>{["pending","approved"].includes(r.status)&&<button onClick={()=>void cancelReservation(r.id)} disabled={busyId===r.id}>Cancel</button>}</div>):<p className="activity-empty">No reservation requests yet.</p>}</div><div><h3>Borrowed books & due dates</h3>{loans.filter(l=>!l.returned_at).length?loans.filter(l=>!l.returned_at).map(l=><div className="activity-row" key={l.id}><span>{bookName(l.book_id)}</span><span>Due {new Date(l.due_at).toLocaleDateString()}</span></div>):<p className="activity-empty">No active loans recorded.</p>}</div></div></section>}
    <footer><Link className="brand" href="/"><span className="brand-mark">E</span><span>BMS EBook<span className="brand-dot">.</span></span></Link><span>Find it before you walk there.</span><span>© {new Date().getFullYear()} BMS EBook</span></footer>
    {notice&&<div className="toast" role="status"><span>{notice}</span><button onClick={()=>setNotice("")}>×</button></div>}
  </main>;
}
