import type { Metadata } from "next";
import Link from "next/link";
import { CoachingStart } from "@/components/CoachingStart";
import { Flash } from "@/components/Flash";
import { PublicShell } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Interview coaching",
  description: "Practise a spoken job interview with Sam, the Talent Crafters interview coach, and get feedback on every answer.",
};

export default async function InterviewCoachingPage({ searchParams }: { searchParams: Promise<{ error?: string; level?: string }> }) {
  const query = await searchParams;
  return (
    <PublicShell>
      <section className="page-hero">
        <p className="eyebrow">Interview coaching</p>
        <h1>Practise your interview with Sam.</h1>
        <p className="coach-intro">
          Sam is our interview coach. Tell us your experience level and Sam will ask you real interview questions out loud.
          Answer by speaking or typing. Sam listens, answers what you ask, and gives you a tip on each question.
        </p>
      </section>
      <section className="wrap coach-wrap">
        <Flash error={query.error} />
        <CoachingStart initialLevel={query.level} />
        <p className="muted coach-guide-link">
          New to interviews? Read the <Link href="/interview-coaching/junior-guide">junior interview guide</Link>: 20 common questions with suggested answers,
          questions to ask the interviewer, and a preparation checklist.
        </p>
      </section>
    </PublicShell>
  );
}
