"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Group = {
  id: string;
  name: string;
  budget?: number;
  revealDate?: string;
  inviteCode: string;
  ownerId: string;
  membersCount: number;
  activated?: boolean;
};

type Member = { userId: string; role: "owner" | "member"; name: string; email?: string };

const SESSION_KEY = "ss_session";

export default function GroupDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = (params?.id || "").toString();
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [assignment, setAssignment] = useState<{ id: string; name: string; email?: string } | null>(null);
  const [editBudget, setEditBudget] = useState<string>("");
  const [editReveal, setEditReveal] = useState<string>("");
  const [saving, setSaving] = useState(false);
  // wishlist state (per-group per-user)
  const [wlItems, setWlItems] = useState<{ id: string; title: string; url?: string; notes?: string }[]>([]);
  const [wlTitle, setWlTitle] = useState("");
  const [wlUrl, setWlUrl] = useState("");
  const [wlNotes, setWlNotes] = useState("");
  const [wlError, setWlError] = useState<string | null>(null);
  // recipient wishlist (read-only)
  const [rcpOpen, setRcpOpen] = useState(false);
  const [rcpItems, setRcpItems] = useState<{ id: string; title: string; url?: string; notes?: string }[] | null>(null);
  const [rcpLoading, setRcpLoading] = useState(false);
  const [rcpError, setRcpError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      const s = raw ? (JSON.parse(raw) as { id?: string }) : null;
      setUserId(s?.id ?? null);
    } catch {}
  }, []);

  useEffect(() => {
    async function load() {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const [gRes, mRes] = await Promise.all([
          fetch(`/api/groups/${encodeURIComponent(id)}`),
          fetch(`/api/groups/${encodeURIComponent(id)}/members`),
        ]);
        const gData = await gRes.json();
        if (!gRes.ok) throw new Error(gData.error || "Failed to load group");
        const mData = await mRes.json();
        if (!mRes.ok) throw new Error(mData.error || "Failed to load members");
        setGroup(gData as Group);
        setMembers(Array.isArray(mData.members) ? (mData.members as Member[]) : []);
      } catch (e) {
        setError(e instanceof Error && e.message ? e.message : "An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const groupId = group?.id;
  useEffect(() => {
    async function loadWishlist() {
      if (!groupId || !userId) return;
      try {
        const res = await fetch(`/api/wishlist?userId=${encodeURIComponent(userId)}&groupId=${encodeURIComponent(groupId)}`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.items)) setWlItems(data.items);
        else setWlItems([]);
      } catch {
        setWlItems([]);
      }
    }
    loadWishlist();
  }, [groupId, userId]);

  const shareUrl = useMemo(() => {
    if (!group || typeof window === "undefined") return "";
    return `${window.location.origin}/join/${group.inviteCode}`;
  }, [group]);

  useEffect(() => {
    if (group) {
      setEditBudget(group.budget !== undefined ? String(group.budget) : "");
      setEditReveal(group.revealDate || "");
    }
  }, [group]);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setActionMsg("Copied");
      setTimeout(() => setActionMsg(null), 1200);
    } catch {}
  }

  async function onDelete() {
    if (!group || !userId) return;
    const ok = window.confirm("Delete this group? This cannot be undone.");
    if (!ok) return;
    setActionErr(null);
    try {
      const res = await fetch(`/api/groups/${encodeURIComponent(group.id)}?userId=${encodeURIComponent(userId)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setActionErr(data.error || "Failed to delete group");
        return;
      }
      router.push("/groups/mine");
    } catch {
      setActionErr("Network error deleting group");
    }
  }

  async function fetchAssignment() {
    if (!group || !userId) return;
    try {
      const res = await fetch(`/api/groups/${encodeURIComponent(group.id)}/assignment?userId=${encodeURIComponent(userId)}`);
      const data = await res.json();
      if (res.ok && data.assigned) setAssignment(data.assigned);
      else setAssignment(null);
    } catch {
      // ignore
    }
  }

  async function onActivate() {
    if (!group || !userId) return;
    setActionErr(null);
    try {
      const res = await fetch(`/api/groups/${encodeURIComponent(group.id)}/activate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionErr(data.error || "Failed to activate");
        return;
      }
      setActionMsg("Secret Santa activated!");
      setGroup((g) => (g ? { ...g, activated: true } : g));
      await fetchAssignment();
      setTimeout(() => setActionMsg(null), 1500);
    } catch {
      setActionErr("Network error activating");
    }
  }

  async function addWishlistItem(e: React.FormEvent) {
    e.preventDefault();
    setWlError(null);
    if (!userId || !group) return;
    const t = wlTitle.trim();
    if (!t) {
      setWlError("Please enter an item name.");
      return;
    }
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, groupId: group.id, title: t, url: wlUrl.trim() || undefined, notes: wlNotes.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setWlError(data.error || "Failed to add item");
      } else {
        setWlItems((prev) => [data, ...prev]);
        setWlTitle("");
        setWlUrl("");
        setWlNotes("");
      }
    } catch {
      setWlError("Network error. Please try again.");
    }
  }

  async function removeWishlistItem(id: string) {
    if (!userId || !group) return;
    try {
      const res = await fetch(`/api/wishlist/${encodeURIComponent(id)}?userId=${encodeURIComponent(userId)}&groupId=${encodeURIComponent(group.id)}`, { method: "DELETE" });
      if (res.ok) setWlItems((prev) => prev.filter((i) => i.id !== id));
    } catch {}
  }

  async function toggleRecipientWishlist() {
    if (!group || !assignment) return;
    const willOpen = !rcpOpen;
    setRcpOpen(willOpen);
    if (willOpen && rcpItems === null) {
      setRcpLoading(true);
      setRcpError(null);
      try {
        const res = await fetch(`/api/wishlist?userId=${encodeURIComponent(assignment.id)}&groupId=${encodeURIComponent(group.id)}`);
        const data = await res.json();
        if (!res.ok) setRcpError(data.error || "Failed to load wishlist");
        else setRcpItems(Array.isArray(data.items) ? data.items : []);
      } catch {
        setRcpError("Network error loading wishlist");
      } finally {
        setRcpLoading(false);
      }
    }
  }

  async function onSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    if (!group || !userId) return;
    setSaving(true);
    setActionErr(null);
    try {
      const payload = {
        userId,
        budget: editBudget.trim() === "" ? null : Number(editBudget),
        revealDate: editReveal.trim() === "" ? null : editReveal.trim(),
      };
      const res = await fetch(`/api/groups/${encodeURIComponent(group.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionErr(data.error || "Failed to save changes");
      } else {
        setGroup((g) => (g ? { ...g, budget: data.budget, revealDate: data.revealDate } : g));
        setActionMsg("Saved changes");
        setTimeout(() => setActionMsg(null), 1500);
      }
    } catch {
      setActionErr("Network error saving changes");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="text-sm text-foreground/70">Loading…</div>
      </main>
    );
  }

  if (error || !group) {
    return (
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Group</h1>
        <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error || "Group not found"}</p>
      </main>
    );
  }

  const isOwner = userId && group.ownerId === userId;

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{group.name}</h1>
          {!isOwner ? (
            <div className="mt-2 text-sm text-foreground/80">
              {group.budget !== undefined && <span>Budget: ${group.budget} · </span>}
              {group.revealDate && <span>Reveal: {group.revealDate}</span>}
            </div>
          ) : (
            <form onSubmit={onSaveDetails} className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <label className="flex items-center gap-2">
                <span className="text-foreground/80">Budget</span>
                <input
                  value={editBudget}
                  onChange={(e) => setEditBudget(e.target.value)}
                  inputMode="decimal"
                  placeholder="e.g., 50"
                  className="h-8 w-28 px-2 rounded-md border border-black/10 dark:border-white/15 bg-background"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="text-foreground/80">Reveal</span>
                <input
                  type="date"
                  value={editReveal}
                  onChange={(e) => setEditReveal(e.target.value)}
                  className="h-8 px-2 rounded-md border border-black/10 dark:border-white/15 bg-background"
                />
              </label>
              <button
                type="submit"
                disabled={saving}
                className="h-8 px-3 inline-flex items-center justify-center rounded-md border border-black/10 dark:border-white/15 hover:bg-foreground/5"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </form>
          )}
        </div>
        <div className="flex gap-2">
          {isOwner && (
            <>
              <button
                onClick={onActivate}
                disabled={(group?.activated && members.length < 2) || members.length < 2}
                className="h-9 px-3 inline-flex items-center justify-center rounded-md border border-black/10 dark:border-white/15 text-sm hover:bg-foreground/5 disabled:opacity-60"
              >
                {group?.activated ? "Regenerate Matches" : "Activate Secret Santa"}
              </button>
              <button
                onClick={onDelete}
                className="h-9 px-3 inline-flex items-center justify-center rounded-md border border-red-400 text-red-700 dark:text-red-400 text-sm hover:bg-red-500/10"
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {actionErr && (
        <div className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">{actionErr}</div>
      )}
      {actionMsg && (
        <div className="mt-3 text-sm text-green-700 dark:text-green-400" role="status">{actionMsg}</div>
      )}

      {!group.activated ? (
        <section className="mt-6 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
          <h2 className="text-base sm:text-lg font-medium">Invite</h2>
          <div className="mt-2 text-sm flex items-center gap-2 flex-wrap">
            <span className="font-medium">Code:</span>
            <code className="px-2 py-0.5 rounded bg-foreground/10 font-mono text-sm">{group.inviteCode}</code>
            <button onClick={() => copy(group.inviteCode)} className="text-xs px-2 h-7 rounded border border-black/10 dark:border-white/15 hover:bg-foreground/5">Copy</button>
          </div>
          <div className="mt-2 text-sm flex items-center gap-2 flex-wrap">
            <span className="font-medium">Share link:</span>
            <a href={shareUrl} className="underline break-all" onClick={(e) => e.preventDefault()}>
              {shareUrl}
            </a>
            <button onClick={() => copy(shareUrl)} className="text-xs px-2 h-7 rounded border border-black/10 dark:border-white/15 hover:bg-foreground/5">Copy</button>
          </div>
        </section>
      ) : null}

      <section className="mt-6 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
        <h2 className="text-base sm:text-lg font-medium">Members ({members.length})</h2>
        {members.length === 0 ? (
          <p className="mt-2 text-sm text-foreground/80">No members yet.</p>
        ) : (
          <ul className="mt-2 grid gap-2">
            {members.map((m) => (
              <li key={m.userId} className="flex items-center justify-between text-sm">
                <span>{m.name}</span>
                <span className="capitalize text-foreground/60">{m.role}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {userId && (
        <section className="mt-6 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
          <h2 className="text-base sm:text-lg font-medium">My Wishlist ({group.name})</h2>
          <form onSubmit={addWishlistItem} className="mt-3 grid gap-3">
            {wlError && <div className="text-sm text-red-600 dark:text-red-400">{wlError}</div>}
            <label className="grid gap-1">
              <span className="text-sm font-medium">Item name</span>
              <input value={wlTitle} onChange={(e) => setWlTitle(e.target.value)} className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background" />
            </label>
            <label className="grid gap-1">
              <span className="text-sm font-medium">Link (optional)</span>
              <input value={wlUrl} onChange={(e) => setWlUrl(e.target.value)} className="h-10 px-3 rounded-md border border-black/10 dark:border-white/15 bg-background" />
            </label>
            <label className="grid gap-1">
              <span className="text-sm font-medium">Notes (optional)</span>
              <textarea value={wlNotes} onChange={(e) => setWlNotes(e.target.value)} rows={3} className="px-3 py-2 rounded-md border border-black/10 dark:border-white/15 bg-background" />
            </label>
            <div>
              <button type="submit" className="h-9 px-3 inline-flex items-center justify-center rounded-md border border-black/10 dark:border-white/15 text-sm hover:bg-foreground/5">Add</button>
            </div>
          </form>

          <div className="mt-4">
            {wlItems.length === 0 ? (
              <p className="text-sm text-foreground/80">No items yet.</p>
            ) : (
              <ul className="grid gap-2">
                {wlItems.map((i) => (
                  <li key={i.id} className="rounded-md border border-black/10 dark:border-white/10 p-3 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium">{i.title}</div>
                      {i.url && (
                        <a href={i.url} target="_blank" rel="noopener noreferrer" className="text-xs underline break-all">{i.url}</a>
                      )}
                      {i.notes && <p className="text-xs text-foreground/80 mt-1 whitespace-pre-wrap">{i.notes}</p>}
                    </div>
                    <button onClick={() => removeWishlistItem(i.id)} className="text-xs px-2 h-7 rounded border border-black/10 dark:border-white/15 hover:bg-foreground/5">Remove</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <section className="mt-6 rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
        <h2 className="text-base sm:text-lg font-medium">Your Secret Santa</h2>
        {!group.activated ? (
          <p className="mt-2 text-sm text-foreground/80">Matches have not been activated yet.</p>
        ) : assignment ? (
          <div className="mt-2 text-sm">
            <p>
              You will buy a gift for <span className="font-medium">{assignment.name}</span>.
            </p>
            <div className="mt-2">
              <button
                onClick={toggleRecipientWishlist}
                className="h-8 px-3 inline-flex items-center justify-center rounded-md border border-black/10 dark:border-white/15 text-xs hover:bg-foreground/5"
              >
                {rcpOpen ? "Hide wishlist" : "View wishlist"}
              </button>
            </div>
            {rcpOpen && (
              <div className="mt-3">
                {rcpLoading && <div className="text-xs text-foreground/70">Loading wishlist…</div>}
                {rcpError && <div className="text-xs text-red-600 dark:text-red-400">{rcpError}</div>}
                {rcpItems && (
                  rcpItems.length === 0 ? (
                    <div className="text-xs text-foreground/70">No items yet.</div>
                  ) : (
                    <ul className="grid gap-2">
                      {rcpItems.map((i) => (
                        <li key={i.id} className="rounded-md border border-black/10 dark:border-white/10 p-3">
                          <div className="text-sm font-medium">{i.title}</div>
                          {i.url && (
                            <a href={i.url} target="_blank" rel="noopener noreferrer" className="text-xs underline break-all">{i.url}</a>
                          )}
                          {i.notes && <p className="text-xs text-foreground/80 mt-1 whitespace-pre-wrap">{i.notes}</p>}
                        </li>
                      ))}
                    </ul>
                  )
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-2">
            <button
              onClick={fetchAssignment}
              className="h-9 px-3 inline-flex items-center justify-center rounded-md border border-black/10 dark:border-white/15 text-sm hover:bg-foreground/5"
            >
              Reveal my match
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
