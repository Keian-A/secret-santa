"use client";

import { useEffect, useRef, useState } from "react";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [groupsOpen, setGroupsOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node;
      if (
        open &&
        target &&
        !menuRef.current?.contains(target) &&
        !btnRef.current?.contains(target)
      ) {
        setOpen(false);
        setGroupsOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-black/10 dark:border-white/10 bg-background/80 backdrop-blur">
      <div className="relative mx-auto max-w-6xl h-14 px-3 sm:px-4 flex items-center">
        <button
          ref={btnRef}
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls="app-menu"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-foreground/5 focus-visible:outline outline-2 outline-offset-2 outline-foreground/30"
        >
          <span className="sr-only">Menu</span>
          <span className="flex flex-col gap-1.5">
            <span className="block h-0.5 w-5 bg-foreground rounded" />
            <span className="block h-0.5 w-5 bg-foreground rounded" />
            <span className="block h-0.5 w-5 bg-foreground rounded" />
          </span>
        </button>

        <div className="ml-3 text-[15px] sm:text-lg font-semibold tracking-tight select-none">
          Secret Santa
        </div>

        {open && (
          <>
            {/* backdrop to allow outside click closing on small screens */}
            <div className="fixed inset-0 z-40" aria-hidden onClick={() => setOpen(false)} />

            <div
              ref={menuRef}
              id="app-menu"
              role="menu"
              className="absolute left-2 top-full z-50 mt-2 w-56 rounded-md border border-black/10 dark:border-white/10 bg-background shadow-lg"
            >
              <nav className="py-1">
                <a
                  role="menuitem"
                  href="/"
                  className="block px-3 py-2 text-sm hover:bg-foreground/5"
                  onClick={() => setOpen(false)}
                >
                  Home
                </a>
                <button
                  type="button"
                  role="menuitem"
                  aria-haspopup="true"
                  aria-expanded={groupsOpen}
                  onClick={() => setGroupsOpen((v) => !v)}
                  className="w-full text-left block px-3 py-2 text-sm hover:bg-foreground/5"
                >
                  Groups
                </button>
                {groupsOpen && (
                  <div className="pb-1">
                    <a
                      role="menuitem"
                      href="/groups"
                      className="block px-6 py-2 text-sm hover:bg-foreground/5"
                      onClick={() => {
                        setGroupsOpen(false);
                        setOpen(false);
                      }}
                    >
                      Create a Group
                    </a>
                    <a
                      role="menuitem"
                      href="/join"
                      className="block px-6 py-2 text-sm hover:bg-foreground/5"
                      onClick={() => {
                        setGroupsOpen(false);
                        setOpen(false);
                      }}
                    >
                      Join a Group
                    </a>
                  </div>
                )}
                <a
                  role="menuitem"
                  href="/settings"
                  className="block px-3 py-2 text-sm hover:bg-foreground/5"
                  onClick={() => setOpen(false)}
                >
                  Settings
                </a>
              </nav>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
