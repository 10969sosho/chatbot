export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-8 w-48 rounded-lg bg-zinc-200"></div>
        <div className="h-4 w-96 rounded bg-zinc-100"></div>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="h-32 rounded-xl bg-zinc-200"></div>
        <div className="h-32 rounded-xl bg-zinc-200"></div>
        <div className="h-32 rounded-xl bg-zinc-200"></div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 h-96">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="h-6 w-32 rounded bg-zinc-200"></div>
            <div className="h-8 w-24 rounded-lg bg-zinc-100"></div>
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-zinc-100"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 rounded bg-zinc-100"></div>
                  <div className="h-3 w-1/4 rounded bg-zinc-50"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
