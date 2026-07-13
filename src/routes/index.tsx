import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { joinWaitlist } from "~/server/kin";

export const Route = createFileRoute("/")({
  component: Home,
});

const CITIES = [
  "Cape Town",
  "Johannesburg",
  "Durban",
  "Nairobi",
  "Lagos",
  "Accra",
  "Casablanca",
  "Nairobi",
];

function Home() {
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [firstName, setFirstName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }
    setLoading(true);
    try {
      const result = await joinWaitlist({ data: { email, city, firstName } });
      if (result.success) {
        setSubmitted(true);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
        <div className="animate-[fadeIn_0.5s_ease-out]">
          <span className="inline-flex size-16 items-center justify-center rounded-full bg-amber-100 text-3xl dark:bg-amber-950">
            ✨
          </span>
        </div>
        <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
          You're on the list!
        </h1>
        <p className="max-w-md text-lg text-gray-600 dark:text-gray-400">
          We'll let you know when{" "}
          {city ? `${city} is ready` : "we launch in your city"}
          . In the meantime, tell a friend — Kin works best when your crew is on it.
        </p>
        <a
          href="/quiz"
          className="mt-4 rounded-full bg-amber-500 px-8 py-3 font-semibold text-white transition hover:bg-amber-600"
        >
          Take the compatibility quiz →
        </a>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6">
      <div className="flex w-full max-w-2xl flex-col items-center gap-10 text-center">
        {/* Badge */}
        <span className="rounded-full bg-amber-50 px-4 py-1.5 text-sm font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-300">
          Real-life friendship, curated
        </span>

        {/* Hero */}
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          No swiping. No profiles.
          <br />
          <span className="text-amber-500">Real dinners with real people.</span>
        </h1>
        <p className="max-w-lg text-lg text-gray-600 dark:text-gray-400">
          Kin books you into a small-group dinner, coffee, or walk with
          compatible strangers. You show up — we handle matching, venue, and
          timing.
        </p>

        {/* How it works */}
        <div className="grid w-full grid-cols-3 gap-4 text-left sm:gap-8">
          {[
            { step: "1", title: "Tell us about you", desc: "A quick quiz matches your lifestyle and interests." },
            { step: "2", title: "We pick the group", desc: "3–5 compatible people, same city, same vibe." },
            { step: "3", title: "Show up & connect", desc: "Dinner, coffee, or a walk — no pressure, just people." },
          ].map((item) => (
            <div key={item.step} className="flex flex-col gap-2">
              <span className="text-3xl font-bold text-amber-500">{item.step}</span>
              <h3 className="font-semibold">{item.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Waitlist form */}
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-gray-50 p-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-1 text-xl font-bold">Get early access</h2>
          <p className="mb-5 text-sm text-gray-500">
            Be the first in your city when we launch.
          </p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              type="text"
              placeholder="First name (optional)"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
            />
            <input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
            />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
            >
              <option value="">Select your city</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="other">Other (not listed)</option>
            </select>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-amber-500 px-6 py-3 font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Joining..." : "Join the waitlist"}
            </button>
          </form>
        </div>

        {/* Footer */}
        <footer className="pb-8 text-sm text-gray-400 dark:text-gray-600">
          <a href="/quiz" className="underline hover:text-gray-600 dark:hover:text-gray-400">
            Take the compatibility quiz
          </a>
          {" · "}
          <a href="/dashboard" className="underline hover:text-gray-600 dark:hover:text-gray-400">
            Dashboard
          </a>
          {" · "}
          <a href="/admin" className="underline hover:text-gray-600 dark:hover:text-gray-400">
            Admin
          </a>
        </footer>
      </div>
    </main>
  );
}