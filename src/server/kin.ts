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
    key: "age_range",
    question: "What's your age range?",
    options: ["21–25", "26–30", "31–35", "36–40", "41+"],
  },
  {
    key: "weekend_vibe",
    question: "What's your typical weekend vibe?",
    options: ["Outdoor adventure", "Cozy café", "Night out", "Creative workshop", "Staying in"],
  },
  {
    key: "conversation_style",
    question: "How do you prefer conversations?",
    options: ["Deep dives", "Light and playful", "Group banter", "One-on-one"],
  },
  {
    key: "looking_for",
    question: "What are you hoping to find?",
    options: ["New friends", "Activity buddies", "Local community", "Meaningful connections"],
  },
  {
    key: "topics",
    question: "What topics excite you most?",
    options: ["Tech & startups", "Food & drink", "Arts & culture", "Fitness & wellness", "Travel & exploration"],
  },
  {
    key: "frequency",
    question: "How often would you want to meet up?",
    options: ["Weekly", "Bi-weekly", "Monthly", "Whenever works"],
  },
  {
    key: "conversation_role",
    question: "What's your conversation style?",
    options: ["I ask lots of questions", "I love sharing stories", "I'm a good listener", "I enjoy debating ideas"],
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
