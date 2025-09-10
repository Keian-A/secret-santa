"use client";

import { useEffect, useMemo, useState } from "react";

type WishItem = {
  id: string;
  title: string;
  url?: string;
  notes?: string;
  createdAt: string;
};

const SESSION_KEY = "ss_session";

function storageKey(userId?: string) {
  return userId ? `ss_wishlist_${userId}` : `ss_wishlist_guest`;
}

function randomId(len = 10) {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: len }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishItem[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const userId = useMemo(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return undefined;
      const session = JSON.parse(raw) as { id?: string };
      return session?.id;
    } catch {
      return undefined;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (userId) {
        try {
          const res = await fetch(`/api/wishlist?userId=${encodeURIComponent(userId)}`);
          const data = await res.json();
          if (!cancelled) setItems(Array.isArray(data.items) ? data.items : []);
          return;
        } catch {}
      }
      // Fallback to local guest storage
      try {
        const raw = localStorage.getItem(storageKey(userId));
        if (!cancelled) setItems(raw ? (JSON.parse(raw) as WishItem[]) : []);
      } catch {
        if (!cancelled) setItems([]);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  function save(next: WishItem[]) {
    setItems(next);
    if (!userId) {
      try {
        localStorage.setItem(storageKey(userId), JSON.stringify(next));
      } catch {}
    }
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const t = title.trim();
    if (!t) {
      setError("Please enter an item name.");
      return;
    }
    if (userId) {
      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, title: t, url: url.trim() || undefined, notes: notes.trim() || undefined }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to add item");
        } else {
          setItems((prev) => [data as WishItem, ...prev]);
          setTitle("");
          setUrl("");
          setNotes("");
        }
        return;
      } catch {
        setError("Network error. Please try again.");
        return;
      }
    }
    // Guest mode: local-only
    const newItem: WishItem = {
      id: randomId(12),
      title: t,
      url: url.trim() || undefined,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    } as any;
    const next = [newItem, ...items];
    save(next);
    setTitle("");
    setUrl("");
    setNotes("");
  }

  async function remove(id: string) {
    if (userId) {
      try {
        const res = await fetch(`/api/wishlist/${encodeURIComponent(id)}?userId=${encodeURIComponent(userId)}`, {
          method: "DELETE",
        });
        if (res.ok) setItems((prev) => prev.filter((i) => i.id !== id));
        return;
      } catch {}
    }
    const next = items.filter((i) => i.id !== id);
    save(next);
  }

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Your Wishlist</h1>
      <p className="mt-2 text-sm text-foreground/80">
        Add items with links so your Secret Santa can browse what you like.
      </p>
      {!userId && (
        <p className="mt-2 text-xs text-foreground/70">
          You’re not logged in. Items are saved only on this device. <a className="underline" href="/login">Log in</a> to sync across devices.
        </p>
      )}

      <form onSubmit={onAdd} className="mt-6 grid gap-3 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
        {error && (
          <div className="text-sm text-red-600 dark:text-red-400" role="alert">{error}</div>
        )}
        <label className="grid gap-1">
          <span className="text-sm font-medium">Item name</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Cozy blanket"
            className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
          />
        </label>
        <label className="grid gap-1">
          <span className="text-sm font-medium">Link (optional)</span>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/product"
            className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background"
          />
        </label>
        <label className="grid gap-1">
          <span className="text-sm font-medium">Notes (optional)</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="px-3 py-2 rounded-md border border-black/10 dark:border-white/15 bg-background"
            placeholder="Color, size, or anything else"
          />
        </label>
        <button
          type="submit"
          className="mt-1 inline-flex items-center justify-center h-10 px-4 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90"
        >
          Add to Wishlist
        </button>
      </form>

      <section className="mt-6">
        <h2 className="text-base sm:text-lg font-medium">Items</h2>
        {items.length === 0 ? (
          <p className="mt-2 text-sm text-foreground/80">No items yet. Add your first item above.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {items.map((i) => (
              <li key={i.id} className="rounded-md border border-black/10 dark:border-white/10 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium">{i.title}</div>
                    {i.url && (
                      <a href={i.url} target="_blank" rel="noopener noreferrer" className="text-xs underline break-all">
                        {i.url}
                      </a>
                    )}
                    {i.notes && (
                      <p className="mt-1 text-xs text-foreground/80 whitespace-pre-wrap">{i.notes}</p>
                    )}
                  </div>
                  <button
                    onClick={() => remove(i.id)}
                    className="text-xs px-2 h-7 rounded border border-black/10 dark:border-white/15 hover:bg-foreground/5"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
