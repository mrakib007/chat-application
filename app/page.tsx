import Link from "next/link";

export default function Home() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#07111f] px-6 text-slate-100">
      <section className="max-w-xl text-center">
        <p className="mb-4 text-sm font-semibold tracking-[0.22em] text-cyan-200 uppercase">Relay</p>
        <h1 className="text-5xl font-semibold tracking-[-0.06em] text-white sm:text-7xl">
          Conversation, without the distance.
        </h1>
        <p className="mx-auto mt-6 max-w-md text-lg leading-8 text-slate-400">
          A real-time chat experience for direct and group conversations.
        </p>
        <Link
          href="/login"
          className="mt-9 inline-flex h-13 items-center justify-center rounded-2xl bg-cyan-300 px-6 font-semibold text-[#07111f] transition hover:bg-cyan-200 focus:outline-none focus:ring-4 focus:ring-cyan-200/25"
        >
          Open the demo
        </Link>
      </section>
    </main>
  );
}
