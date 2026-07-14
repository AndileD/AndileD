import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { getWaitlistCount, createEvent } from "~/server/kin";

export const Route = createFileRoute("/admin")({
  component: Admin,
  loader: async () => ({
    waitlistCount: await getWaitlistCount(),
  }),
});

const ADMIN_PASSWORD = "kin2025"; // Simple shared password for MVP

function Admin() {
  const waitlistCount = Route.useLoaderData().waitlistCount;
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [venue, setVenue] = useState("");
  const [city, setCity] = useState("");
  const [maxParticipants, setMaxParticipants] = useState(8);
  const [priceCents, setPriceCents] = useState(1999);
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState(false);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthed(true);
      setError("");
    } else {
      setError("Incorrect password");
    }
  };

  const handleCreateEvent = async (e: FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await createEvent({
        data: {
          title,
          description,
          eventDate: new Date(eventDate).toISOString(),
          venue,
          city,
          maxParticipants: Number(maxParticipants),
          priceCents: Number(priceCents),
        },
      });
      setCreated(true);
      setTitle("");
      setDescription("");
      setEventDate("");
      setVenue("");
      setCity("");
    } catch {
      setError("Failed to create event");
    } finally {
      setCreating(false);
    }
  };

  if (!authed) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-gray-50 p-8 dark:border-gray-800 dark:bg-gray-900">
          <h1 className="mb-2 text-center text-xl font-bold">Admin</h1>
          <form onSubmit={handleLogin} className="flex flex-col gap-3">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
            />
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-amber-500 px-6 py-3 font-semibold text-white transition hover:bg-amber-600"
            >
              Sign in
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-dvh max-w-2xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Admin</h1>
        <p className="mt-1 text-sm text-gray-500">Manage Kin events and signups</p>
      </div>

      <div className="flex flex-col gap-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Waitlist signups", value: waitlistCount },
            { label: "Cities live", value: 0 },
            { label: "Events this month", value: 0 },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 p-4 text-center dark:border-gray-800"
            >
              <div className="text-3xl font-bold text-amber-500">{stat.value}</div>
              <div className="mt-1 text-xs text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Signups table */}
        <section className="rounded-2xl border border-gray-200 p-6 dark:border-gray-800">
          <h2 className="mb-2 text-lg font-bold">Recent waitlist signups</h2>
          <p className="mb-4 text-xs text-gray-400">
            Signups are viewable once the database is connected.
          </p>
          <div className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-400 dark:bg-gray-900">
            <p>Connect a database to see signups here.</p>
            <p className="mt-1 text-xs">
              Add DATABASE_URL via the Neon card to enable live data.
            </p>
          </div>
        </section>

        {/* Create event */}
        <section className="rounded-2xl border border-gray-200 p-6 dark:border-gray-800">
          <h2 className="mb-4 text-lg font-bold">Create event</h2>
          {created && (
            <div className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
              Event created! (Offline mode — will be saved to the database when connected.)
            </div>
          )}
          <form onSubmit={handleCreateEvent} className="flex flex-col gap-3">
            <input
              type="text"
              placeholder="Event title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
            />
            <textarea
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="datetime-local"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
              />
              <input
                type="text"
                placeholder="Venue name"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
              />
              <input
                type="number"
                placeholder="Max participants"
                value={maxParticipants}
                onChange={(e) => setMaxParticipants(Number(e.target.value))}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
              />
              <input
                type="number"
                placeholder="Price (cents)"
                value={priceCents}
                onChange={(e) => setPriceCents(Number(e.target.value))}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
              />
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button
              type="submit"
              disabled={creating}
              className="w-full rounded-xl bg-amber-500 px-6 py-3 font-semibold text-white transition hover:bg-amber-600 disabled:opacity-60"
            >
              {creating ? "Creating..." : "Create event"}
            </button>
          </form>
        </section>
      </div>

      <footer className="mt-12 text-center text-sm text-gray-400">
        <a href="/" className="underline hover:text-gray-600 dark:hover:text-gray-400">
          Home
        </a>
      </footer>
    </main>
  );
}