import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { QUIZ_QUESTIONS, submitQuiz, joinWaitlist } from "~/server/kin";

export const Route = createFileRoute("/quiz")({
  component: QuizPage,
});

function QuizPage() {
  const [email, setEmail] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showEmailPrompt, setShowEmailPrompt] = useState(false);

  const question = QUIZ_QUESTIONS[currentStep];
  const isLast = currentStep === QUIZ_QUESTIONS.length - 1;
  const progress = ((currentStep + 1) / QUIZ_QUESTIONS.length) * 100;

  const handleAnswer = (option: string) => {
    const key = question.key;
    const updated = { ...answers, [key]: option };
    setAnswers(updated);

    if (isLast) {
      // If they haven't entered email yet, show prompt
      if (!email) {
        setAnswers(updated);
        setShowEmailPrompt(true);
        return;
      }
      handleSubmit(updated);
    } else {
      setAnswers(updated);
      setCurrentStep((s) => s + 1);
    }
  };

  const handleSubmit = async (responses?: Record<string, string>) => {
    const finalAnswers = responses || answers;
    setLoading(true);
    setError("");
    try {
      // Join waitlist first if not already
      if (!submitted) {
        await joinWaitlist({ data: { email, city: "" } });
      }
      await submitQuiz({ data: { email, responses: finalAnswers } });
      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = () => {
    if (!email.includes("@")) {
      setError("Please enter a valid email");
      return;
    }
    setShowEmailPrompt(false);
    handleSubmit(answers);
  };

  if (submitted) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
        <div className="animate-[fadeIn_0.5s_ease-out]">
          <span className="inline-flex size-16 items-center justify-center rounded-full bg-amber-100 text-3xl dark:bg-amber-950">
            🎉
          </span>
        </div>
        <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
          Quiz complete!
        </h1>
        <p className="max-w-md text-lg text-gray-600 dark:text-gray-400">
          We'll use your answers to match you with the perfect group. You're on
          the waitlist — we'll reach out when your city is live.
        </p>
        <div className="flex gap-4">
          <a
            href="/"
            className="rounded-full bg-amber-500 px-8 py-3 font-semibold text-white transition hover:bg-amber-600"
          >
            Back home
          </a>
          <a
            href="/dashboard"
            className="rounded-full border border-gray-300 px-8 py-3 font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300"
          >
            Dashboard
          </a>
        </div>
      </main>
    );
  }

  if (showEmailPrompt) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-gray-50 p-8 text-center dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-2 text-xl font-bold">Almost done!</h2>
          <p className="mb-6 text-sm text-gray-500">
            Enter your email to save your quiz and get on the waitlist.
          </p>
          <div className="flex flex-col gap-3">
            <input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-gray-700 dark:bg-gray-800"
            />
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button
              onClick={handleEmailSubmit}
              disabled={loading}
              className="w-full rounded-xl bg-amber-500 px-6 py-3 font-semibold text-white transition hover:bg-amber-600 disabled:opacity-60"
            >
              {loading ? "Saving..." : "Save my answers"}
            </button>
            <button
              onClick={() => setShowEmailPrompt(false)}
              className="text-sm text-gray-400 underline"
            >
              Go back
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6">
      <div className="w-full max-w-lg">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between text-sm text-gray-500">
            <span>Compatibility quiz</span>
            <span>
              {currentStep + 1} of {QUIZ_QUESTIONS.length}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
            <div
              className="h-full rounded-full bg-amber-500 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question card */}
        <div className="animate-[fadeIn_0.3s_ease-out]">
          <h2 className="mb-6 text-2xl font-bold tracking-tight">
            {question.question}
          </h2>
          <div className="flex flex-col gap-3">
            {question.options.map((option) => (
              <button
                key={option}
                onClick={() => handleAnswer(option)}
                className={`w-full rounded-xl border px-5 py-4 text-left text-sm font-medium transition ${
                  answers[question.key] === option
                    ? "border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                    : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600"
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          {/* Back button */}
          {currentStep > 0 && (
            <button
              onClick={() => setCurrentStep((s) => s - 1)}
              className="mt-6 text-sm text-gray-400 underline hover:text-gray-600"
            >
              ← Previous question
            </button>
          )}
        </div>
      </div>
    </main>
  );
}