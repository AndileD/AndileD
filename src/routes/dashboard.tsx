import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, type FormEvent } from "react";
import {
  getMyBookings,
  getQuizResponses,
  joinWaitlist,
} from "~/server/kin";

export const Route = createFileRoute("/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const [email, setEmail] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [bookings, setBookings] = useState<Awaited<ReturnType<typeof getMyBookings>>>([]);
  const [quizResponses, setQuizResponses] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setLoading(true);
    // Ensure they're on the waitlist
    await joinWaitlist({ data: { email, city: "" } });
    const [bk, qr] = await Promise.all([
      getMyBookings({ data: { email } }),
      getQuizResponses({ data: { email } }),
    ]);
    setBookings(bk);
    setQuizResponses(qr);
    setLoggedIn(true);
    setLoading(false);
  };

  if (!loggedIn) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-gray-50 p-8 text-center dark:border-gray-800 dark:bg-gray-900">
          <h1 className="mb-2 text-2xl font-bold">Your Kin dashboard</h1>
          <p className="mb-6 text-sm text-gray-500">
            Enter your email to see your upcoming events and profile.
          </p>
          <form onSubmit={handleLogin} className="flex flex-col gap-3">
            <input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-amber-500 px-6 py-3 font-semibold text-white transition hover:bg-amber-600 disabled:opacity-60"
            >
              {loading ? "Loading..." : "View my dashboard"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const hasQuiz = Object.keys(quizResponses).length > 0;

  return (
    <main className="mx-auto min-h-dvh max-w-2xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Your Kin dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">{email}</p>
      </div>

      <div className="flex flex-col gap-8">
        {/* Profile / Quiz status */}
        <section className="rounded-2xl border border-gray-200 p-6 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Your profile</h2>
              <p className="text-sm text-gray-500">
                {hasQuiz
                  ? "Quiz completed — we know your preferences!"
                  : "Take the quiz so we can match you better."}
              </p>
            </div>
            {!hasQuiz ? (
              <a
                href="/quiz"
                className="rounded-full bg-amber-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-amber-600"
              >
                Take quiz
              </a>
            ) : (
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-950 dark:text-green-300">
                Complete
              </span>
            )}
          </div>

          {hasQuiz && (
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {Object.entries(quizResponses).map(([key, value]) => (
                <div key={key} className="rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-900">
                  <span className="block text-xs text-gray-400">
                    {key.replace(/_/g, " ")}
                  </span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Upcoming events */}
        <section className="rounded-2xl border border-gray-200 p-6 dark:border-gray-800">
          <h2 className="mb-4 text-lg font-bold">Your events</h2>
          {bookings.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-400">
              <p>No events yet.</p>
              <p className="mt-1">
                We'll book you in as soon as your city launches!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {bookings.map((event) => (
                <div
                  key={event.id}
                  className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-900"
                >
                  <h3 className="font-semibold">{event.title}</h3>
                  <p className="text-sm text-gray-500">
                    {event.venue} · {event.city}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(event.eventDate).toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Referral / Share */}
        <section className="rounded-2xl border border-gray-200 p-6 text-center dark:border-gray-800">
          <h2 className="text-lg font-bold">Invite friends</h2>
          <p className="mt-1 text-sm text-gray-500">
            Kin works best when your friends are on it. Share the link!
          </p>
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.origin);
            }}
            className="mt-4 rounded-full border border-gray-300 px-6 py-2 text-sm font-semibold transition hover:bg-gray-100 dark:border-gray-600"
          >
            Copy invite link
          </button>
        </section>
      </div>

      <footer className="mt-12 text-center text-sm text-gray-400">
        <a href="/" className="underline hover:text-gray-600 dark:hover:text-gray-400">
          Home
        </a>
        {" · "}
        <a href="/quiz" className="underline hover:text-gray-600 dark:hover:text-gray-400">
          Quiz
        </a>
      </footer>
    </main>
  );
}