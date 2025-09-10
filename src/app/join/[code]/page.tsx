"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const SESSION_KEY = "ss_session";
const PENDING_JOIN_KEY = "ss_pending_join_code";

export default function JoinByCodePage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const code = (params?.code || "").toString();
  const [status, setStatus] = useState<string>("Joining group…");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function run() {
      const raw = typeof window !== "undefined" ? localStorage.getItem(SESSION_KEY) : null;
      if (!raw) {
        // remember and ask to log in
        try {
          localStorage.setItem(PENDING_JOIN_KEY, code);
        } catch {}
        setStatus("Redirecting to log in…");
        router.push("/login");
        return;
      }
      try {
        const session = JSON.parse(raw) as { id?: string };
        const userId = session?.id;
        if (!userId) throw new Error("Missing user id");
        const res = await fetch("/api/groups/join", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, code }),
        });
        const data = await res.json();
        if (res.status === 409) {
          setStatus("You are already a member. Redirecting…");
          setTimeout(() => router.push("/groups/mine"), 900);
          return;
        }
        if (res.status === 403) {
          setStatus("This group is closed to new members. Redirecting…");
          setTimeout(() => router.push("/groups/mine"), 1200);
          return;
        }
        if (!res.ok) {
          setError(data.error || "Failed to join group");
          setStatus("");
        } else {
          setStatus("Joined! Redirecting…");
          setTimeout(() => router.push("/groups/mine"), 900);
        }
      } catch (e: any) {
        setError("An unexpected error occurred.");
        setStatus("");
      }
    }
    if (code) run();
  }, [code, router]);

  return (
    <main className="mx-auto max-w-md px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Join Group</h1>
      {status && <p className="mt-3 text-sm text-foreground/80">{status}</p>}
      {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
      {!status && !error && (
        <p className="mt-3 text-sm text-foreground/80">Processing invite…</p>
      )}
    </main>
  );
}
