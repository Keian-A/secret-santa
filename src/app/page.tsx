export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-14">
      <section className="text-center">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Welcome to Secret Santa</h1>
        <p className="mt-3 text-sm sm:text-base text-foreground/80">
          Plan effortless gift exchanges. Create groups, share wishlists with links, and get smart gift ideas.
        </p>
      </section>

      <section className="mt-8 grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2">
        <div className="rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
          <h2 className="text-base sm:text-lg font-medium">Create Groups</h2>
          <p className="mt-2 text-sm text-foreground/80">
            Spin up private groups for friends, family, or teams. Invite participants and set rules like budget and reveal date.
          </p>
        </div>

        <div className="rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
          <h2 className="text-base sm:text-lg font-medium">Wishlists with Links</h2>
          <p className="mt-2 text-sm text-foreground/80">
            Add personal gift ideas with direct links to products you like. Your Secret Santa can view your list and shop in a click.
          </p>
        </div>

        <div className="rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
          <h2 className="text-base sm:text-lg font-medium">Smart Suggestions</h2>
          <p className="mt-2 text-sm text-foreground/80">
            Get auto‑generated gift ideas inspired by your linked items and preferences—handy for Santas needing a nudge.
          </p>
        </div>

        <div className="rounded-lg border border-black/10 dark:border-white/10 bg-background p-5 shadow-sm">
          <h2 className="text-base sm:text-lg font-medium">Match & Reveal</h2>
          <p className="mt-2 text-sm text-foreground/80">
            Randomize matches fairly and keep identities secret until reveal. Manage everything in one place.
          </p>
        </div>
      </section>

      <div className="mt-8 flex gap-3 justify-center">
        <a
          href="#wishlist"
          className="inline-flex items-center justify-center h-10 px-4 rounded-md border border-black/10 dark:border-white/15 text-sm font-medium hover:bg-foreground/5"
        >
          Build Your Wishlist
        </a>
      </div>
    </main>
  );
}
