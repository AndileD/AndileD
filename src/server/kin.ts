import { createServerFn } from "@tanstack/react-start";
import { sql } from "~/db";
import { setupSchema } from "~/db/schema";

// ──────────────────────────────────────────
// Waitlist
// ──────────────────────────────────────────

export const joinWaitlist = createServerFn({ method: "POST" })
  .validator((data: { email: string; city: string; firstName?: string }) => {
    if (!data.email || !data.email.includes("@")) {
      throw new Error("Valid email is required");
    }
    return data;
  })
  .handler(async ({ data }) => {
    try {
      const db = sql();
      await db`
        INSERT INTO waitlist_signups (email, city, first_name)
        VALUES (${data.email}, ${data.city}, ${data.firstName || null})
        ON CONFLICT (email) DO UPDATE SET city = ${data.city}
        RETURNING id
      `;
      return { success: true };
    } catch (err) {
      if (err instanceof Error && err.message.includes("DATABASE_URL")) {
        // No database yet — store in memory for now (or just succeed silently)
        return { success: true, offline: true };
      }
      throw err;
    }
  });

export const getWaitlistCount = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const db = sql();
    const rows = await db`SELECT COUNT(*) as count FROM waitlist_signups`;
    return rows[0]?.count ?? 0;
  } catch {
    return 0;
  }
});

// ──────────────────────────────────────────
// Quiz
// ──────────────────────────────────────────

export interface QuizQuestion {
  key: string;
  question: string;
  options: string[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    key: "social_battery",
    question: "What's your social battery like?",
    options: [
      "I recharge by being around people — the more the merrier",
      "I like a good conversation but need quiet time too",
      "I'm happiest in small groups with space to breathe",
    ],
  },
  {
    key: "conversation_style",
    question: "What kind of conversation do you enjoy most?",
    options: [
      "Deep dives — life, meaning, ideas, the big questions",
      "A mix — serious topics and plenty of laughs",
      "Light and fun — I'm here to laugh and keep it easy",
    ],
  },
  {
    key: "life_stage",
    question: "What stage of life are you in?",
    options: [
      "Just starting out — early career, exploring the city",
      "Building — established career, settling into routines",
      "Established — rooted, maybe a family, career is stable",
      "Transitioning — new city, new chapter, new anything",
    ],
  },
  {
    key: "dinner_vibe",
    question: "What's your ideal dinner vibe?",
    options: [
      "Casual and cosy — a neighbourhood spot with good vibes",
      "Something with energy — a buzzy place with character",
      "A proper night out — great food, some drinks, the whole experience",
    ],
  },
  {
    key: "social_openness",
    question: "How do you feel about new people?",
    options: [
      "I love meeting strangers — bring them on",
      "I'm open to it, but I warm up slowly",
      "I'm here because I want to try, but it takes me a minute",
    ],
  },
  {
    key: "availability",
    question: "What's your availability like?",
    options: [
      "Weekday evenings (after work)",
      "Weekend lunches or early dinners",
      "Super flexible — I can make most things work",
    ],
  },
  {
    key: "referral_source",
    question: "How did you hear about Kin?",
    options: [
      "Friend told me",
      "Social media (Instagram, TikTok, Twitter)",
      "Article or newsletter",
      "Other",
    ],
  },
];

export const submitQuiz = createServerFn({ method: "POST" })
  .validator((data: { email: string; responses: Record<string, string> }) => {
    if (!data.email || !data.email.includes("@")) {
      throw new Error("Valid email is required");
    }
    return data;
  })
  .handler(async ({ data }) => {
    try {
      const db = sql();
      for (const [questionKey, answer] of Object.entries(data.responses)) {
        await db`
          INSERT INTO quiz_responses (email, question_key, answer)
          VALUES (${data.email}, ${questionKey}, ${answer})
          ON CONFLICT (email, question_key) DO UPDATE SET answer = ${answer}
        `;
      }
      return { success: true };
    } catch (err) {
      if (err instanceof Error && err.message.includes("DATABASE_URL")) {
        return { success: true, offline: true };
      }
      throw err;
    }
  });

export const getQuizResponses = createServerFn({ method: "GET" })
  .validator((data: { email: string }) => data)
  .handler(async ({ data }) => {
    try {
      const db = sql();
      const rows = await db`
        SELECT question_key, answer FROM quiz_responses WHERE email = ${data.email}
      `;
      const responses: Record<string, string> = {};
      for (const row of rows) {
        responses[String(row.question_key)] = String(row.answer);
      }
      return responses;
    } catch {
      return {};
    }
  });

// ──────────────────────────────────────────
// Events
// ──────────────────────────────────────────

export const getUpcomingEvents = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const db = sql();
    const rows = await db`
      SELECT id, title, description, event_date, venue, city, max_participants, price_cents
      FROM events
      WHERE event_date > NOW()
      ORDER BY event_date ASC
      LIMIT 10
    `;
    return rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      description: String(r.description ?? ""),
      eventDate: String(r.event_date),
      venue: String(r.venue),
      city: String(r.city),
      maxParticipants: Number(r.max_participants),
      priceCents: Number(r.price_cents),
    }));
  } catch {
    return [];
  }
});

export const createEvent = createServerFn({ method: "POST" })
  .validator((data: {
    title: string; description: string; eventDate: string;
    venue: string; city: string; maxParticipants: number; priceCents: number;
  }) => data)
  .handler(async ({ data }) => {
    try {
      const db = sql();
      await db`
        INSERT INTO events (title, description, event_date, venue, city, max_participants, price_cents)
        VALUES (${data.title}, ${data.description}, ${data.eventDate}, ${data.venue}, ${data.city}, ${data.maxParticipants}, ${data.priceCents})
      `;
      return { success: true };
    } catch (err) {
      if (err instanceof Error && err.message.includes("DATABASE_URL")) {
        return { success: true, offline: true };
      }
      throw err;
    }
  });

export const bookEvent = createServerFn({ method: "POST" })
  .validator((data: { email: string; eventId: string }) => data)
  .handler(async ({ data }) => {
    try {
      const db = sql();
      await db`
        INSERT INTO bookings (email, event_id)
        VALUES (${data.email}, ${Number(data.eventId)})
        ON CONFLICT DO NOTHING
      `;
      return { success: true };
    } catch (err) {
      if (err instanceof Error && err.message.includes("DATABASE_URL")) {
        return { success: true, offline: true };
      }
      throw err;
    }
  });

export const getMyBookings = createServerFn({ method: "GET" })
  .validator((data: { email: string }) => data)
  .handler(async ({ data }) => {
    try {
      const db = sql();
      const rows = await db`
        SELECT e.id, e.title, e.event_date, e.venue, e.city
        FROM bookings b
        JOIN events e ON e.id = b.event_id
        WHERE b.email = ${data.email}
        ORDER BY e.event_date DESC
        LIMIT 20
      `;
      return rows.map((r) => ({
        id: String(r.id),
        title: String(r.title),
        eventDate: String(r.event_date),
        venue: String(r.venue),
        city: String(r.city),
      }));
    } catch {
      return [];
    }
  });

// ──────────────────────────────────────────
// Admin
// ──────────────────────────────────────────

export const getWaitlistSignups = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const db = sql();
    const rows = await db`
      SELECT email, city, first_name, created_at
      FROM waitlist_signups
      ORDER BY created_at DESC
      LIMIT 100
    `;
    return rows.map((r) => ({
      email: String(r.email),
      city: String(r.city ?? ""),
      firstName: String(r.first_name ?? ""),
      createdAt: String(r.created_at),
    }));
  } catch {
    return [];
  }
});
