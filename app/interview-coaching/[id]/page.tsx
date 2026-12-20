import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LogoRoll } from "@/components/LogoRoll";
import { OfficeAdvert } from "@/components/OfficeAdvert";
import { SamInterview } from "@/components/SamInterview";
import { PublicShell } from "@/components/SiteChrome";
import { COACHING_LEVELS, coachingScript, isCoachingLevel, reviewAnswer, sessionQuestions } from "@/lib/coaching";
import { content, getCoachingSession } from "@/lib/repo";

export const metadata: Metadata = { title: "Interview with Sam", robots: { index: false } };
export const dynamic = "force-dynamic";

function reportDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Johannesburg" });
}

export default async function CoachingSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = getCoachingSession(id.slice(0, 80));
  if (!session || !isCoachingLevel(session.level)) notFound();
  const level = COACHING_LEVELS[session.level];
  const questions = sessionQuestions(session.level, session.questions);
  const junior = session.level === "junior";
  const copy = content();

  if (!session.completed_at) {
    return (
      <PublicShell>
        <section className="call-stage">
          <LogoRoll />
          <div className="wrap coach-wrap call-page">
            <div className="call-aside">
              <p className="eyebrow">Interview coaching · {level.label} ({level.years})</p>
              <h1>Your interview call with Sam.</h1>
              <p>
                Sam will greet you, introduce himself and prepare you for {session.position ? <b>the {session.position} position</b> : "your interview"}.
                Speak to him as you would to a real interviewer.
              </p>
              <ul className="call-tips">
                <li>Find a quiet place and turn your sound on.</li>
                <li>Answer out loud, or ask Sam if something is unclear.</li>
                <li>Sam listens, answers what you said, then gives a tip on how to handle the question.</li>
                <li>You receive a full report at the end.</li>
              </ul>
              {junior ? (
                <p className="muted coach-guide-link">
                  Want to prepare first? Read the <Link href="/interview-coaching/junior-guide">junior interview guide</Link>.
                </p>
              ) : null}
            </div>
            <SamInterview
              sessionId={session.id}
              firstName={session.first_name}
              position={session.position}
              officePhone={copy.phone}
              script={coachingScript(session.level, session.first_name, questions, session.position)}
              questions={questions}
              cloudVoice={Boolean(process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION)}
            />
          </div>
        </section>
      </PublicShell>
    );
  }

  const answers: string[] = JSON.parse(session.answers || "[]");
  const answered = answers.filter((answer) => answer && answer.trim()).length;
  const reviews = questions.map((question, index) => reviewAnswer(answers[index] || "", question));
  const strong = reviews.filter((review) => review.score >= 4).length;
  const score = session.score ?? 0;
  const verdict = score >= 75 ? "Interview ready" : score >= 45 ? "Good foundation, keep practising" : "More practice recommended";
  return (
    <PublicShell>
      <section className="page-hero">
        <p className="eyebrow">Interview report · {level.label} ({level.years})</p>
        <h1>Your interview report, {session.first_name}.</h1>
      </section>
      <section className="wrap coach-wrap">
        <div className="coach-card coach-summary">
          <div className="coach-score" style={{ ["--score" as string]: `${score}%` }}>
            <b>{score}%</b>
          </div>
          <div>
            <h2>{verdict}</h2>
            <dl className="report-facts">
              <div><dt>Candidate</dt><dd>{session.first_name} {session.surname}</dd></div>
              <div><dt>Position</dt><dd>{session.position || "Not specified"}</dd></div>
              <div><dt>Interview date</dt><dd>{reportDate(session.completed_at)}</dd></div>
              <div><dt>Answered</dt><dd>{answered} of {questions.length} questions</dd></div>
              <div><dt>Strong answers</dt><dd>{strong}</dd></div>
            </dl>
            <p className="muted">
              This report is generated automatically from your answers. It looks at the length of each answer, whether it covers the points
              employers listen for, and whether you gave an example. A Talent Crafters consultant may contact you on {session.phone} to help you
              prepare further.
            </p>
            <div className="coach-cta">
              <Link className="btn" href="/jobs">Browse jobs</Link>
              {junior ? <Link className="btn ghost" href="/interview-coaching/junior-guide">Junior interview guide</Link> : null}
              <Link className="btn ghost" href={`/interview-coaching?level=${session.level}`}>Practise again</Link>
            </div>
          </div>
        </div>
        <h2 className="report-title">Question-by-question feedback</h2>
        <ol className="coach-review">
          {questions.map((question, index) => {
            const review = reviews[index];
            return (
              <li key={question.text} className="coach-card">
                <div className="coach-review-head">
                  <h3><span>Question {index + 1}</span>{question.text}</h3>
                  <span className={`coach-mark m${review.score}`}>{review.score}/5</span>
                </div>
                <p className="coach-answer">{answers[index] ? answers[index] : <em>No answer recorded.</em>}</p>
                <ul>
                  {review.notes.map((note) => <li key={note}>{note}</li>)}
                </ul>
                {question.answer ? (
                  <details className="coach-suggested">
                    <summary>Suggested answer</summary>
                    <p>“{question.answer}”</p>
                  </details>
                ) : null}
                <p className="coach-tip"><b>Coach tip:</b> {question.tip}</p>
              </li>
            );
          })}
        </ol>
        <OfficeAdvert phone={copy.phone} whatsapp={copy.whatsapp} />
      </section>
    </PublicShell>
  );
}
