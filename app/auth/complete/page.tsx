"use client";

// Supabase sends students back here after Google sign-in. Keep this route in place.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AuthCompletePage() {
  const router = useRouter();
  const [message, setMessage] = useState("Finishing your Google sign-in...");

  useEffect(() => {
    let active = true;

    async function finishSignIn() {
      if (!supabase) {
        setMessage("Sign-in is unavailable because Supabase is not configured.");
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session?.user) {
        if (active) setMessage(error?.message || "We couldn't confirm your Google sign-in. Please try again.");
        return;
      }

      const user = data.session.user;
      const displayName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split("@")[0] ||
        "Book reader";

      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({ id: user.id, display_name: displayName }, { onConflict: "id" });

      if (profileError) {
        if (active) setMessage(`Signed in, but we couldn't update your profile: ${profileError.message}`);
        return;
      }

      if (active) router.replace("/library");
    }

    finishSignIn();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="login-page">
      <div className="login-wrap">
        <section className="modal login-card">
          <div className="eyebrow"><span className="eyebrow-line" /> GOOGLE SIGN-IN</div>
          <h2>Almost there.</h2>
          <p role="status">{message}</p>
          <Link className="button button-quiet" href="/login">Back to sign in</Link>
        </section>
      </div>
    </main>
  );
}
