export function AuthShell({ children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground sm:p-6 lg:p-10">
      <div className="grid w-full max-w-[920px] grid-cols-1 overflow-hidden rounded-[24px] border border-border bg-card p-3 shadow-[0_2px_10px_rgba(13,23,15,0.04)] md:grid-cols-12 md:gap-2">
        {/* Left Visual Panel */}
        <section
          aria-hidden="true"
          className="relative hidden overflow-hidden rounded-[18px] bg-[#E3F5E5] p-8 md:col-span-5 md:flex md:min-h-[520px] md:flex-col md:justify-between"
        >
          <h2 className="relative z-10 max-w-[240px] text-[26px] leading-[1.2] font-semibold tracking-[-0.4px] text-[#0D170F]">
            Organize your campus records with clarity.
          </h2>

          {/* Minimal vertical sage accent columns inspired by the reference layout */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-56 items-end justify-start gap-2 px-4 opacity-90">
            <div className="h-44 w-16 rounded-t-[10px] bg-gradient-to-t from-[#3EA03F]/45 via-[#74B876]/25 to-transparent" />
            <div className="h-52 w-20 rounded-t-[10px] bg-gradient-to-t from-[#24892B]/50 via-[#3EA03F]/25 to-transparent" />
            <div className="h-36 w-14 rounded-t-[10px] bg-gradient-to-t from-[#74B876]/45 via-[#AFFBB0]/25 to-transparent" />
            <div className="h-28 w-12 rounded-t-[10px] bg-gradient-to-t from-[#3EA03F]/25 to-transparent" />
          </div>
        </section>

        {/* Right Form Panel */}
        <main className="flex flex-col justify-center px-4 py-6 sm:px-8 sm:py-8 md:col-span-7 lg:px-10">
          <div className="mx-auto flex w-full max-w-[380px] flex-col gap-5">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
