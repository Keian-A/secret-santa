"use client";

import { useEffect, useMemo, useState } from "react";

type Group = {
  id: string;
  name: string;
  inviteCode: string;
  members: { userId: string; role: "owner" | "member" }[];
};

const SESSION_KEY = "ss_session";

export default function MyGroupsPage() {
  const [session, setSession] = useState<{ id?: string; email?: string } | null | undefined>(undefined);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      setSession(raw ? (JSON.parse(raw) as { id?: string; email?: string }) : null);
    } catch {
      setSession(null);
    }
  }, []);

  const [groups, setGroups] = useState<Group[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [membersCache, setMembersCache] = useState<Record<string, { loading: boolean; error?: string | null; data?: { userId: string; role: "owner" | "member"; name: string; email?: string }[] }>>({});

  useEffect(() => {
    async function load() {
      if (!session?.id) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/groups?userId=${encodeURIComponent(session.id)}`);
        const data = await res.json();
        if (!res.ok) setError(data.error || "Failed to load groups");
        else setGroups(Array.isArray(data.groups) ? data.groups : []);
      } catch {
        setError("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    if (session !== undefined) load();
  }, [session?.id, session]);

  if (session === undefined) {
    return (
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">My Groups</h1>
        <p className="mt-2 text-sm text-foreground/80">Loading…</p>
      </main>
    );
  }

  if (!session?.id) {
    return (
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">My Groups</h1>
        <p className="mt-2 text-sm text-foreground/80">
          Please <a className="underline" href="/login">log in</a> to view your groups.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">My Groups</h1>
      <p className="mt-2 text-sm text-foreground/80">Groups you created or joined.</p>

      {error && (
        <div className="mt-4 text-sm text-red-600 dark:text-red-400" role="alert">{error}</div>
      )}

      {loading ? (
        <div className="mt-6 text-sm text-foreground/70">Loading…</div>
      ) : groups && groups.length ? (
        <ul className="mt-6 grid gap-3">
          {groups.map((g) => {
            const me = g.members.find((m) => m.userId === session?.id);
            const role = me?.role || "member";
            return (
              <li key={g.id} className="rounded-md border border-black/10 dark:border-white/10 p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">{g.name}</div>
                  <div className="text-xs text-foreground/70 capitalize">Role: {role}</div>
                  {/* Members expandable */}
                  <div className="mt-2">
                    <button
                      className="text-xs underline"
                      onClick={async () => {
                        const isOpen = !!expanded[g.id];
                        const next = { ...expanded, [g.id]: !isOpen };
                        setExpanded(next);
                        if (!isOpen && !membersCache[g.id]) {
                          setMembersCache((prev) => ({ ...prev, [g.id]: { loading: true } }));
                          try {
                            const res = await fetch(`/api/groups/${encodeURIComponent(g.id)}/members`);
                            const data = await res.json();
                            if (!res.ok) {
                              setMembersCache((prev) => ({ ...prev, [g.id]: { loading: false, error: data.error || "Failed to load members" } }));
                            } else {
                              setMembersCache((prev) => ({ ...prev, [g.id]: { loading: false, data: data.members || [] } }));
                            }
                          } catch {
                            setMembersCache((prev) => ({ ...prev, [g.id]: { loading: false, error: "Network error" } }));
                          }
                        }
                      }}
                    >
                      {expanded[g.id] ? "Hide members" : "Show members"}
                    </button>
                    {expanded[g.id] && (
                      <div className="mt-2">
                        {membersCache[g.id]?.loading && (
                          <div className="text-xs text-foreground/70">Loading members…</div>
                        )}
                        {membersCache[g.id]?.error && (
                          <div className="text-xs text-red-600 dark:text-red-400">{membersCache[g.id]?.error}</div>
                        )}
                        {membersCache[g.id]?.data && (
                          <ul className="text-xs grid gap-1">
                            {membersCache[g.id]!.data!.map((m) => (
                              <li key={m.userId} className="flex items-center justify-between">
                                <span>{m.name}</span>
                                <span className="capitalize text-foreground/60">{m.role}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`/groups/${encodeURIComponent(g.id)}`}
                    className="inline-flex items-center justify-center text-xs px-2 h-7 rounded border border-black/10 dark:border-white/15 hover:bg-foreground/5"
                  >
                    Open
                  </a>
                {role === "owner" && (
                  <button
                    onClick={async () => {
                      const ok = window.confirm("Delete this group? This cannot be undone.");
                      if (!ok) return;
                      try {
                        const res = await fetch(`/api/groups/${encodeURIComponent(g.id)}?userId=${encodeURIComponent(session!.id as string)}`, { method: "DELETE" });
                        if (res.ok) {
                          setGroups((prev) => prev.filter((x) => x.id !== g.id));
                          setActionMsg("Group deleted.");
                          setTimeout(() => setActionMsg(null), 1500);
                        } else {
                          const data = await res.json();
                          setError(data.error || "Failed to delete group");
                        }
                      } catch {
                        setError("Network error deleting group");
                      }
                    }}
                    className="text-xs px-2 h-7 rounded border border-red-400 text-red-700 dark:text-red-400 hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                )}
                </div>
              </li>
            );
        })}
        </ul>
      ) : (
        <p className="mt-6 text-sm text-foreground/80">You aren’t in any groups yet.</p>
      )}
      {actionMsg && <div className="mt-4 text-sm text-green-700 dark:text-green-400">{actionMsg}</div>}
    </main>
  );
}
