import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="text-center space-y-4">
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight">
          Practice live mock interviews with AI
        </h1>
        <p className="text-sm sm:text-base text-black/70 dark:text-white/70 max-w-2xl mx-auto">
          Voice-enabled practice for frontend, DSA, and ML. Get instant feedback on
          relevance, fluency, tone, and clarity — then track your progress over time.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/interview"
            className="inline-flex items-center justify-center rounded-md bg-black text-white px-4 py-2 text-sm font-medium hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg:white/90"
          >
            Start Interview
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10"
          >
            View Dashboard
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-lg border p-4">
          <h3 className="font-medium">Domain-specific question banks</h3>
          <p className="text-sm text-black/70 dark:text-white/70">
            Choose tracks like Frontend, DSA, and ML to focus your practice.
          </p>
        </div>
        <div className="rounded-lg border p-4">
          <h3 className="font-medium">Voice-first interview simulator</h3>
          <p className="text-sm text-black/70 dark:text:white/70">
            Speak your answers, powered by speech-to-text and natural voice output.
          </p>
        </div>
        <div className="rounded-lg border p-4">
          <h3 className="font-medium">Instant AI feedback</h3>
          <p className="text-sm text-black/70 dark:text-white/70">
            Get actionable insights on content, clarity, tone, and delivery.
          </p>
        </div>
      </section>
    </div>
  );
}
