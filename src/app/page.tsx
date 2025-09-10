import Image from "next/image";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-14">
      <section className="text-center">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Welcome to Secret Santa</h1>
        <p className="mt-3 text-sm sm:text-base text-foreground/80">
          Plan effortless gift exchanges. Create groups, share wishlists with links, and get smart gift ideas.
        </p>
      </section>

      <section className="mt-8 grid gap-5 sm:gap-7 grid-cols-1">
        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-background p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="sm:max-w-[60%]">
              <h2 className="text-lg sm:text-xl font-semibold">Create Groups</h2>
              <p className="mt-2 text-sm sm:text-base text-foreground/80">
                Spin up private groups for friends, family, or teams. Invite participants and set rules like budget and reveal date.
              </p>
            </div>
            <div className="flex-none self-center">
              <Image
                src="/santa-group.png"
                alt="Santa group illustration"
                width={220}
                height={220}
                className="w-[160px] h-auto sm:w-[220px]"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-background p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="sm:max-w-[60%]">
              <h2 className="text-lg sm:text-xl font-semibold">Wishlists with Links</h2>
              <p className="mt-2 text-sm sm:text-base text-foreground/80">
                Add personal gift ideas with direct links to products you like. Your Secret Santa can view your list and shop in a click.
              </p>
            </div>
            <div className="flex-none self-center">
              <Image
                src="/santa-list.png"
                alt="Santa checklist illustration"
                width={220}
                height={220}
                className="w-[160px] h-auto sm:w-[220px]"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-background p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="sm:max-w-[60%]">
              <h2 className="text-lg sm:text-xl font-semibold">Smart Suggestions</h2>
              <p className="mt-2 text-sm sm:text-base text-foreground/80">
                Get auto‑generated gift ideas inspired by your linked items and preferences—handy for Santas needing a nudge.
              </p>
            </div>
            <div className="flex-none self-center">
              <Image
                src="/santa-computer.png"
                alt="Santa using a computer illustration"
                width={220}
                height={220}
                className="w-[160px] h-auto sm:w-[220px]"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-background p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="sm:max-w-[60%]">
              <h2 className="text-lg sm:text-xl font-semibold">Match & Reveal</h2>
              <p className="mt-2 text-sm sm:text-base text-foreground/80">
                Randomize matches fairly and keep identities secret until reveal. Manage everything in one place.
              </p>
            </div>
            <div className="flex-none self-center">
              <Image
                src="/santa-gift.png"
                alt="Santa with a gift illustration"
                width={220}
                height={220}
                className="w-[160px] h-auto sm:w-[220px]"
              />
            </div>
          </div>
        </div>
      </section>

      
    </main>
  );
}
