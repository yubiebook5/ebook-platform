"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Book = { id: string; title: string; author: string | null; total_copies: number; available_copies: number; };
type Reservation = { id: string; book_id: string; student_id: string; status: string; created_at: string; };
type Loan = { id: string; book_id: string; student_id: string; due_at: string; issued_at: string; };
type BookRequest = { id: string; requester_name: string; requester_email: string; book_title: string; author: string | null; notes: string | null; status: string; created_at: string; };

export default function LibrarianPage() {
  const [userId,setUserId]=useState("");
  const [allowed,setAllowed]=useState(false);
  const [checking,setChecking]=useState(true);
  const [books,setBooks]=useState<Book[]>([]);
  const [reservations,setReservations]=useState<Reservation[]>([]);
  const [loans,setLoans]=useState<Loan[]>([]);
  const [bookRequests,setBookRequests]=useState<BookRequest[]>([]);
  const [title,setTitle]=useState("");
  const [author,setAuthor]=useState("");
  const [subject,setSubject]=useState("");
  const [isbn,setIsbn]=useState("");
  const [edition,setEdition]=useState("");
  const [location,setLocation]=useState("");
  const [description,setDescription]=useState("");
  const [copies,setCopies]=useState("1");
  const [dueDates,setDueDates]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");

  const refresh=useCallback(async()=>{
    if(!supabase)return;
    const [b,r,l,q]=await Promise.all([
      supabase.from("library_books").select("id,title,author,total_copies,available_copies").order("title"),
      supabase.from("book_reservations").select("id,book_id,student_id,status,created_at").in("status",["pending","approved"]).order("created_at"),
      supabase.from("library_loans").select("id,book_id,student_id,due_at,issued_at").is("returned_at",null).order("due_at"),
      supabase.from("book_requests").select("id,requester_name,requester_email,book_title,author,notes,status,created_at").order("created_at",{ascending:false})
    ]);
    if(b.error||r.error||l.error||q.error)setNotice(b.error?.message||r.error?.message||l.error?.message||q.error?.message||"Could not load library records.");
    setBooks((b.data??[]) as Book[]);setReservations((r.data??[]) as Reservation[]);setLoans((l.data??[]) as Loan[]);setBookRequests((q.data??[]) as BookRequest[]);
  },[]);

  useEffect(()=>{
    if(!supabase){setChecking(false);return;}
    supabase.auth.getSession().then(async({data})=>{
      const id=data.session?.user.id??"";
      setUserId(id);
      if(id){
        const {data:profile}=await supabase!.from("profiles").select("is_librarian").eq("id",id).maybeSingle();
        setAllowed(profile?.is_librarian===true);
        if(profile?.is_librarian===true)void refresh();
      }
      setChecking(false);
    });
    const {data:listener}=supabase.auth.onAuthStateChange(async(_event,session)=>{
      const id=session?.user.id??"";setUserId(id);
      if(id){const {data:profile}=await supabase!.from("profiles").select("is_librarian").eq("id",id).maybeSingle();const yes=profile?.is_librarian===true;setAllowed(yes);if(yes)void refresh();}
      else setAllowed(false);
    });
    return()=>listener.subscription.unsubscribe();
  },[refresh]);

  async function addBook(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!supabase||!userId)return;
    setBusy(true);setNotice("");
    const count=Math.max(0,Number(copies));
    const {error}=await supabase.from("library_books").insert({title:title.trim(),author:author.trim()||null,subject:subject.trim()||null,isbn:isbn.trim()||null,edition:edition.trim()||null,shelf_location:location.trim()||null,description:description.trim()||null,total_copies:count,available_copies:count,created_by:userId});
    if(error)setNotice(error.message);else{setNotice("Book added to the public catalogue.");setTitle("");setAuthor("");setSubject("");setIsbn("");setEdition("");setLocation("");setDescription("");setCopies("1");await refresh();}
    setBusy(false);
  }

  async function updateBookRequest(id:string,status:"reviewing"|"fulfilled"|"declined"){
    if(!supabase)return;setBusy(true);
    const {error}=await supabase.from("book_requests").update({status}).eq("id",id);
    if(error)setNotice(error.message);else{setNotice("Book request updated.");await refresh();}
    setBusy(false);
  }

  async function updateReservation(id:string,status:"approved"|"cancelled"){
    if(!supabase)return;setBusy(true);
    const {error}=await supabase.from("book_reservations").update({status,updated_at:new Date().toISOString()}).eq("id",id);
    if(error)setNotice(error.message);else{setNotice("Reservation updated.");await refresh();}
    setBusy(false);
  }

  async function issueBook(r:Reservation){
    if(!supabase)return;
    const due=dueDates[r.id];
    if(!due){setNotice("Choose a due date before issuing this book.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.from("library_loans").insert({book_id:r.book_id,student_id:r.student_id,issued_by:userId,due_at:new Date(due+"T23:59:59").toISOString()});
    if(error)setNotice(error.code==="23505"?"This student already has this book on loan.":error.message);
    else{
      const {error:doneError}=await supabase.from("book_reservations").update({status:"fulfilled",updated_at:new Date().toISOString()}).eq("id",r.id);
      setNotice(doneError?"Book issued, but reservation status needs a refresh: "+doneError.message:"Book issued. Available-copy count updated automatically.");
      await refresh();
    }
    setBusy(false);
  }

  async function returnBook(loan:Loan){
    if(!supabase)return;setBusy(true);
    const {error}=await supabase.from("library_loans").update({returned_at:new Date().toISOString()}).eq("id",loan.id);
    if(error)setNotice(error.message);else{setNotice("Book marked as returned. Available-copy count updated.");await refresh();}
    setBusy(false);
  }

  const bookTitle=(id:string)=>books.find(b=>b.id===id)?.title??"Book";
  if(checking)return <main className="staff-page"><div className="staff-panel">Checking staff access…</div></main>;
  if(!userId)return <main className="staff-page"><div className="staff-panel"><h1>Library staff sign-in</h1><p>Please log in with your librarian account to manage the catalogue.</p><Link className="button button-primary" href="/login">Log in</Link></div></main>;
  if(!allowed)return <main className="staff-page"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">E</span><span>BMS EBook<span className="brand-dot">.</span></span></Link><nav><Link href="/">Home</Link><Link href="/catalogue">Book catalogue</Link><Link href="/library">Digital shelf</Link></nav></header><section className="staff-hero"><div className="eyebrow"><span className="eyebrow-line"/> LIBRARY OPERATIONS</div><h1>Library setup <em>coming soon.</em></h1><p>The staff console is reserved for the library team. Inventory details and the librarian account will be added here when they are ready.</p></section><section className="staff-content"><div className="staff-panel setup-placeholder"><span className="availability limited">SETUP PENDING</span><h2>Library inventory has not been added yet</h2><p>Book titles, authors, copy counts, shelf locations, librarian access and lending dates will appear here after the library team provides them.</p><div className="placeholder-list"><span>— Book catalogue details</span><span>— Librarian account access</span><span>— Issue and return records</span></div><Link className="button button-quiet" href="/catalogue">View public catalogue ↗</Link></div></section><footer><Link className="brand" href="/"><span className="brand-mark">E</span><span>BMS EBook<span className="brand-dot">.</span></span></Link><span>Library setup pending</span><span>© {new Date().getFullYear()} BMS EBook</span></footer></main>;

  return <main className="staff-page"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">E</span><span>BMS EBook<span className="brand-dot">.</span></span></Link><nav><Link href="/">Home</Link><Link href="/catalogue">Book catalogue</Link><Link href="/library">Digital shelf</Link></nav><div className="top-actions"><Link className="button button-quiet" href="/catalogue">View public catalogue ↗</Link></div></header>
    <section className="staff-hero"><div className="eyebrow"><span className="eyebrow-line"/> LIBRARY OPERATIONS</div><h1>Manage the <em>library.</em></h1><p>Add books, review student reservation requests, and record issue and return activity. Copy availability updates automatically when a book is issued or returned.</p></section>
    <section className="staff-content"><div className="staff-panel"><h2>Add a book to the catalogue</h2><form className="staff-form" onSubmit={addBook}><label>Book title *<input required minLength={2} value={title} onChange={e=>setTitle(e.target.value)}/></label><label>Author<input value={author} onChange={e=>setAuthor(e.target.value)}/></label><label>Subject / department<input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="e.g. Physics"/></label><label>ISBN<input value={isbn} onChange={e=>setIsbn(e.target.value)}/></label><label>Edition<input value={edition} onChange={e=>setEdition(e.target.value)} placeholder="e.g. 3rd edition"/></label><label>Shelf / rack location<input value={location} onChange={e=>setLocation(e.target.value)} placeholder="e.g. Rack A · Shelf 2"/></label><label>Total copies<input type="number" min="0" max="500" required value={copies} onChange={e=>setCopies(e.target.value)}/></label><label className="staff-wide">Description<textarea rows={2} value={description} onChange={e=>setDescription(e.target.value)}/></label><button className="button button-primary" disabled={busy}>{busy?"Saving…":"Add book to catalogue ↗"}</button></form></div>
    <div className="staff-panel"><div className="staff-panel-heading"><h2>Student book suggestions</h2><span>{bookRequests.length} to review</span></div>{bookRequests.length?bookRequests.map(q=><article className="staff-record" key={q.id}><div><b>{q.book_title}</b><small>{q.author||"Author not specified"} · Requested by {q.requester_name} · {q.requester_email}</small>{q.notes&&<small>{q.notes}</small>}<span className={"activity-status "+q.status}>{q.status}</span></div><div className="staff-record-actions"><button className="button button-quiet" disabled={busy} onClick={()=>void updateBookRequest(q.id,"reviewing")}>Reviewing</button><button className="button button-primary" disabled={busy} onClick={()=>void updateBookRequest(q.id,"fulfilled")}>Fulfilled</button><button className="button button-quiet" disabled={busy} onClick={()=>void updateBookRequest(q.id,"declined")}>Decline</button></div></article>):<p className="activity-empty">No student book suggestions yet.</p>}</div>
    <div className="staff-panel"><div className="staff-panel-heading"><h2>Reservation requests</h2><span>{reservations.length} active</span></div>{reservations.length?reservations.map(r=><article className="staff-record" key={r.id}><div><b>{bookTitle(r.book_id)}</b><small>Student ID · {r.student_id.slice(0,8)}… · {new Date(r.created_at).toLocaleDateString()}</small><span className={"activity-status "+r.status}>{r.status}</span></div><div className="staff-record-actions">{r.status==="pending"?<button className="button button-quiet" disabled={busy} onClick={()=>void updateReservation(r.id,"approved")}>Approve</button>:null}<button className="button button-quiet" disabled={busy} onClick={()=>void updateReservation(r.id,"cancelled")}>Decline</button><label>Due date<input type="date" min={new Date().toISOString().slice(0,10)} value={dueDates[r.id]??""} onChange={e=>setDueDates(p=>({...p,[r.id]:e.target.value}))}/></label><button className="button button-primary" disabled={busy||r.status!=="approved"} onClick={()=>void issueBook(r)}>Issue book</button></div></article>):<p className="activity-empty">No active reservation requests.</p>}</div>
    <div className="staff-panel"><div className="staff-panel-heading"><h2>Books currently issued</h2><span>{loans.length} active loans</span></div>{loans.length?loans.map(loan=><article className="staff-record" key={loan.id}><div><b>{bookTitle(loan.book_id)}</b><small>Student ID · {loan.student_id.slice(0,8)}…</small><small>Due {new Date(loan.due_at).toLocaleDateString()}</small></div><button className="button button-primary" disabled={busy} onClick={()=>void returnBook(loan)}>Mark returned</button></article>):<p className="activity-empty">No active loans.</p>}</div>
    <div className="staff-panel"><div className="staff-panel-heading"><h2>Catalogue inventory</h2><span>{books.length} titles</span></div>{books.map(b=><div className="inventory-row" key={b.id}><span><b>{b.title}</b><small>{b.author||"Author not listed"}</small></span><span>{b.available_copies} / {b.total_copies} available</span></div>)}</div></section>
    <footer><Link className="brand" href="/"><span className="brand-mark">E</span><span>BMS EBook<span className="brand-dot">.</span></span></Link><span>Library staff console</span><span>© {new Date().getFullYear()} BMS EBook</span></footer>
    {notice&&<div className="toast" role="status"><span>{notice}</span><button onClick={()=>setNotice("")}>×</button></div>}
  </main>;
}
