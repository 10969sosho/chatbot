import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <header className="sticky top-0 z-10 border-b border-zinc-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="font-semibold tracking-tight">
            ChatbotAI
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <a href="#pricing" className="px-3 py-2 text-zinc-700 hover:text-zinc-900">
              Pricing
            </a>
            <a href="#faq" className="px-3 py-2 text-zinc-700 hover:text-zinc-900">
              FAQ
            </a>
            <Link
              href="/login"
              className="rounded-full px-4 py-2 text-zinc-700 hover:bg-zinc-100"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="rounded-full bg-zinc-900 px-4 py-2 text-white hover:bg-zinc-800"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-10 md:grid-cols-2 md:items-center">
            <div>
              <p className="inline-flex items-center rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700">
                Chatbot AI tanpa ribet teknis
              </p>
              <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
                Aktifkan chatbot di website Anda dalam 1 baris script.
              </h1>
              <p className="mt-4 text-lg leading-8 text-zinc-600">
                Upload dokumen Anda, copy script, dan chatbot langsung live. Semua kontrol ada di dashboard:
                usage, billing, docs, dan log.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-semibold text-white hover:bg-zinc-800"
                >
                  Aktifkan Chatbot di Website Anda
                </Link>
                <a
                  href="#demo"
                  className="inline-flex h-12 items-center justify-center rounded-full border border-zinc-200 px-6 text-sm font-semibold text-zinc-900 hover:bg-zinc-50"
                >
                  Lihat Demo
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6">
              <div className="text-sm font-semibold text-zinc-700">Preview Demo</div>
              <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-4">
                <div className="text-xs text-zinc-500">Chatbot Demo</div>
                <div className="mt-3 space-y-3 text-sm">
                  <div className="rounded-lg bg-zinc-100 px-3 py-2 text-zinc-800">
                    Halo! Saya chatbot demo. Tanyakan hal terkait dokumen Anda.
                  </div>
                  <div className="ml-auto max-w-[80%] rounded-lg bg-zinc-900 px-3 py-2 text-white">
                    Apakah perlu coding?
                  </div>
                  <div className="rounded-lg bg-zinc-100 px-3 py-2 text-zinc-800">
                    Tidak perlu. Cukup copy 1 baris script sebelum {"</body>"}.
                  </div>
                </div>
              </div>
              <div className="mt-4 text-xs text-zinc-500">
                Demo ini hanya preview UI. Chat live aktif setelah Anda upload docs dan ambil script di dashboard.
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-200 bg-white">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-zinc-200 p-6">
                <div className="text-sm font-semibold">1) Upload Docs</div>
                <div className="mt-2 text-sm leading-7 text-zinc-600">PDF, TXT, atau MD. Dokumen milik Anda.</div>
              </div>
              <div className="rounded-2xl border border-zinc-200 p-6">
                <div className="text-sm font-semibold">2) Copy Script</div>
                <div className="mt-2 text-sm leading-7 text-zinc-600">Paste 1 baris script sebelum {"</body>"}.</div>
              </div>
              <div className="rounded-2xl border border-zinc-200 p-6">
                <div className="text-sm font-semibold">3) Chatbot Live</div>
                <div className="mt-2 text-sm leading-7 text-zinc-600">
                  Semua request AI lewat backend kami. Aman & terukur.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="demo" className="border-t border-zinc-200 bg-zinc-50">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <h2 className="text-2xl font-semibold tracking-tight">Demo Preview</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-600">
              Setelah payment sukses, Anda masuk dashboard untuk setup: generate API key, upload docs, lalu ambil script.
            </p>
          </div>
        </section>

        <section id="pricing" className="border-t border-zinc-200 bg-white">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <h2 className="text-2xl font-semibold tracking-tight">Pricing</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-zinc-200 p-6">
                <div className="text-sm font-semibold">Free</div>
                <div className="mt-2 text-3xl font-semibold">Rp0</div>
                <ul className="mt-4 space-y-2 text-sm text-zinc-600">
                  <li>Limit token: kecil</li>
                  <li>Docs: terbatas</li>
                  <li>1 website</li>
                </ul>
                <Link
                  href="/signup?plan=FREE"
                  className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white hover:bg-zinc-800"
                >
                  Mulai Free
                </Link>
              </div>

              <div className="rounded-2xl border border-zinc-900 bg-zinc-900 p-6 text-white">
                <div className="text-sm font-semibold">Basic</div>
                <div className="mt-2 text-3xl font-semibold">RpXXX</div>
                <ul className="mt-4 space-y-2 text-sm text-white/80">
                  <li>Limit token: menengah</li>
                  <li>Docs: lebih banyak</li>
                  <li>3 website</li>
                </ul>
                <Link
                  href="/signup?plan=BASIC"
                  className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
                >
                  Pilih Basic
                </Link>
              </div>

              <div className="rounded-2xl border border-zinc-200 p-6">
                <div className="text-sm font-semibold">Pro</div>
                <div className="mt-2 text-3xl font-semibold">RpXXX</div>
                <ul className="mt-4 space-y-2 text-sm text-zinc-600">
                  <li>Limit token: besar</li>
                  <li>Docs: lebih banyak</li>
                  <li>10 website</li>
                </ul>
                <Link
                  href="/signup?plan=PRO"
                  className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white hover:bg-zinc-800"
                >
                  Pilih Pro
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="border-t border-zinc-200 bg-white">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <h2 className="text-2xl font-semibold tracking-tight">FAQ</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-zinc-200 p-6">
                <div className="text-sm font-semibold">Apakah perlu coding?</div>
                <div className="mt-2 text-sm leading-7 text-zinc-600">
                  Tidak. Cukup copy 1 baris script sebelum {"</body>"}.
                </div>
              </div>
              <div className="rounded-2xl border border-zinc-200 p-6">
                <div className="text-sm font-semibold">Apakah chatbot bisa jawab di luar docs?</div>
                <div className="mt-2 text-sm leading-7 text-zinc-600">
                  Chatbot dipaksa untuk menjawab dari dokumen Anda. Jika tidak ada konteks, chatbot akan memberi jawaban default.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-200 bg-zinc-50">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <div className="rounded-2xl border border-zinc-200 bg-white p-8 md:flex md:items-center md:justify-between">
              <div>
                <div className="text-2xl font-semibold tracking-tight">Mulai sekarang.</div>
                <div className="mt-2 text-sm leading-7 text-zinc-600">
                  Buat akun, pilih plan, bayar, lalu chatbot aktif.
                </div>
              </div>
              <Link
                href="/signup"
                className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-semibold text-white hover:bg-zinc-800 md:mt-0"
              >
                Mulai Sekarang
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
