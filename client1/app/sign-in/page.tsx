export default function SignInPage() {

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-950/80 p-8 shadow-2xl shadow-black/20">
        <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-300">Group 10</p>
        <h1 className="mt-4 text-3xl font-semibold text-white">Sign in to continue</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Please enter a username and password to access the Group 10 Citi Bike and NOAA Weather Dashboard.
        </p>

        <form action="/api/login" method="post" className="mt-8 space-y-4">
          <div>
            <label className="mb-1 block text-sm text-slate-300" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-white"
            />
          </div>

          <input type="hidden" name="callbackUrl" value="/dashboard" />
          <button
            type="submit"
            className="w-full rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-400"
          >
            Sign in
          </button>
        </form>
      </section>
    </main>
  );
}