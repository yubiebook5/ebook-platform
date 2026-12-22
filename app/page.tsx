"use client";

// HOMEPAGE
// Edit the visible headline, intro and main links in the sections below.
// The sign-in listener only hides the Join buttons for students who are logged in.
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
export default function Home(){
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [activeBook, setActiveBook] = useState<string | null>(null);
  const canHoverBooks = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setIsLoggedIn(!!data.session); setAuthReady(true); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => { setIsLoggedIn(!!session); setAuthReady(true); });
    return () => listener.subscription.unsubscribe();
  }, []);
  // Reveal homepage highlights when they enter the phone viewport.
  useEffect(() => {
    const items = document.querySelectorAll(".home-stats > div:not(.stats-note), .home-feature-links > a");
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
  return <main><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">E</span><span>Book</span></Link><nav><Link href="/" aria-current="page">Home</Link><Link href="/catalogue">Book catalogue</Link><Link href="/library">Digital shelf</Link><Link href="/profile">Profile</Link></nav><div className="top-actions">{authReady && !isLoggedIn && <><Link className="button button-quiet" href="/login">Log in</Link><Link className="button button-primary" href="/login?mode=signup">Join EBook</Link></>}</div></header>
<section className="hero home-hero"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> THE STUDENT KNOWLEDGE EXCHANGE</div><h1>Good notes<br/><em>Better together</em></h1><p>One place for your college library: check physical-book availability before you visit, request a reservation, and open shared digital study material anytime.</p><div className="hero-actions"><Link className="button button-primary button-large" href="/catalogue">Check book availability <span>↗</span></Link><Link className="button button-quiet button-large" href="/library">Browse e-books</Link><span className="hero-note">Free to read · Made by students</span></div></div><div className={`hero-art${activeBook ? " has-active-book" : ""}`} onMouseLeave={() => setActiveBook(null)}><button type="button" aria-label="Show Field Notes book content" aria-pressed={activeBook === "back"} onMouseEnter={() => { if (canHoverBooks()) setActiveBook("back"); }} onFocus={() => { if (canHoverBooks()) setActiveBook("back"); }} onClick={() => setActiveBook(activeBook === "back" ? null : "back")} className={`book book-back${activeBook === "back" ? " is-active" : ""}${activeBook && activeBook !== "back" ? " is-dimmed" : ""}`}><span><strong>FIELD<br/>NOTES</strong><small>Organised class notes and study guides, ready to explore.</small></span></button><button type="button" aria-label="Show Ideas in Motion book content" aria-pressed={activeBook === "mid"} onMouseEnter={() => { if (canHoverBooks()) setActiveBook("mid"); }} onFocus={() => { if (canHoverBooks()) setActiveBook("mid"); }} onClick={() => setActiveBook(activeBook === "mid" ? null : "mid")} className={`book book-mid${activeBook === "mid" ? " is-active" : ""}${activeBook && activeBook !== "mid" ? " is-dimmed" : ""}`}><span><strong>IDEAS<br/>IN MOTION</strong><small>Shared explanations, projects and useful learning resources.</small></span></button><button type="button" aria-label="Show Learn Together book content" aria-pressed={activeBook === "front"} onMouseEnter={() => { if (canHoverBooks()) setActiveBook("front"); }} onFocus={() => { if (canHoverBooks()) setActiveBook("front"); }} onClick={() => setActiveBook(activeBook === "front" ? null : "front")} className={`book book-front${activeBook === "front" ? " is-active" : ""}${activeBook && activeBook !== "front" ? " is-dimmed" : ""}`}><span><strong>LEARN<br/>TOGETHER</strong><small>Discover materials contributed by fellow students.</small></span></button></div></section>
<section className="stats-strip home-stats"><div><i className="home-stat-icon" aria-hidden="true">◷</i><strong>24/7</strong><span>Digital access</span></div><div><i className="home-stat-icon" aria-hidden="true">▤</i><strong>LIVE</strong><span>Book availability</span></div><div><i className="home-stat-icon" aria-hidden="true">⌂</i><strong>1</strong><span>Central library catalogue</span></div><div className="stats-note">Less waiting. More learning.</div></section>
<section className="home-feature-links home-feature-section"><Link href="/catalogue"><span>PHYSICAL LIBRARY</span><b>Check availability & reserve a book ↗</b><small>See available copies, shelf locations and your reservation status.</small></Link><Link href="/library"><span>DIGITAL SHELF</span><b>Read shared study materials ↗</b><small>Browse resources across VTU CSE subjects and more, any time.</small></Link></section><section className="join-banner"><div><div className="eyebrow"><span className="eyebrow-line"/> KNOWLEDGE GROWS WHEN SHARED</div><h2>Have something<br/><em>worth passing on?</em></h2><p>Your class notes might be someone else’s breakthrough.</p></div>{authReady && !isLoggedIn && <Link className="button button-light button-large" href="/login?mode=signup">Join and share a resource <span>↗</span></Link>}</section>
<footer><Link className="brand" href="/"><span className="brand-mark">E</span><span>Book</span></Link><span>Built for curious minds. Shared by students.</span><span>© {new Date().getFullYear()} EBook</span></footer></main>;}
