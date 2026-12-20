import type { Metadata } from "next";
import Link from "next/link";
import { PrepChecklist } from "@/components/PrepChecklist";
import { PublicShell } from "@/components/SiteChrome";
import { COACHING_LEVELS } from "@/lib/coaching";

export const metadata: Metadata = {
  title: "Junior job interview questions and answers",
  description: "A practical interview preparation guide for entry-level and junior candidates: 20 common questions with suggested answers, questions to ask, the STAR method and a checklist.",
};

const QUESTIONS_TO_ASK: [string, string][] = [
  ["What does a typical working day look like in this position?", "Understand daily responsibilities."],
  ["What would you expect from the successful candidate during the first three months?", "Understand performance expectations."],
  ["Will training be provided for someone joining this position?", "Understand the onboarding process."],
  ["What are the biggest challenges someone in this role might face?", "Understand the demands of the job."],
  ["How is performance measured in this position?", "Understand how success is evaluated."],
  ["Can you tell me more about the team I would be working with?", "Understand the working environment."],
  ["What systems or software does the company use?", "Understand technical requirements."],
  ["Are there opportunities for career growth and development?", "Understand future opportunities."],
  ["What qualities have made previous employees successful in this position?", "Understand what the employer values."],
  ["What is the company's approach to feedback and employee development?", "Understand how employees are supported."],
  ["What are the next steps in the recruitment process?", "Understand what happens after the interview."],
  ["Is there anything about my qualifications or experience that you would like me to clarify?", "Give yourself an opportunity to address concerns."],
];

const MISTAKES: [string, string][] = [
  ["Saying “I don't know” to every difficult question.", "Rather explain how you would approach the situation or find a solution."],
  ["Speaking negatively about previous employers.", "Always remain respectful and professional."],
  ["Giving very short answers.", "Explain your answers using relevant examples wherever possible."],
  ["Not researching the company.", "Know what the organisation does, its industry and the position you applied for."],
  ["Arriving late or dressing inappropriately.", "Plan your journey and dress professionally according to the workplace."],
  ["Not asking the interviewer any questions.", "Prepare at least three relevant questions before the interview."],
];

const STAR: [string, string, string][] = [
  ["S", "Situation", "Explain the situation or challenge you faced."],
  ["T", "Task", "Explain what you were expected to achieve."],
  ["A", "Action", "Explain what you personally did to address the situation."],
  ["R", "Result", "Explain the outcome and what you learned."],
];

const CHECKLIST = [
  "Research the company and understand what it does.",
  "Read the job description carefully.",
  "Prepare answers to common interview questions.",
  "Practise introducing yourself in 60–90 seconds.",
  "Prepare three or four questions for the interviewer.",
  "Review your CV and know what is written in it.",
  "Prepare examples of your strengths and achievements.",
  "Choose professional interview clothing.",
  "Check the interview location or online meeting link.",
  "Arrive 10–15 minutes early.",
  "Switch your phone to silent.",
  "Thank the interviewer before leaving.",
];

const FINAL_ADVICE: [string, string][] = [
  ["Confidence", "Believe in your abilities, even if you have limited experience."],
  ["Preparation", "Never attend an interview without researching the company."],
  ["Communication", "Speak clearly, listen carefully and answer questions directly."],
  ["Attitude", "Employers can train someone who is willing to learn, but a poor attitude can be difficult to change."],
  ["Professionalism", "Your behaviour before, during and after the interview matters."],
];

export default function JuniorGuidePage() {
  const questions = COACHING_LEVELS.junior.questions;
  return (
    <PublicShell>
      <section className="page-hero">
        <p className="eyebrow">Interview coaching · Junior guide</p>
        <h1>Junior job interview questions and answers.</h1>
        <p className="coach-intro">
          A practical interview preparation guide for entry-level and junior candidates, including recent graduates, interns and first-time job seekers.
        </p>
      </section>
      <section className="wrap guide">
        <div className="coach-card guide-lead">
          <p>
            Employers hiring junior candidates do not always expect extensive experience. They want to see a <b>willingness to learn</b>,
            a <b>positive attitude</b>, <b>professionalism</b>, <b>communication skills</b> and the <b>ability to take responsibility</b>.
          </p>
          <div className="coach-cta">
            <Link className="btn" href="/interview-coaching?level=junior">Practise out loud with Sam</Link>
            <a className="btn ghost" href="#checklist">Preparation checklist</a>
          </div>
        </div>

        <nav className="guide-toc" aria-label="Guide sections">
          <a href="#questions">20 common questions</a>
          <a href="#ask">Questions to ask</a>
          <a href="#introduce">Introduce yourself</a>
          <a href="#mistakes">Mistakes to avoid</a>
          <a href="#star">The STAR method</a>
          <a href="#checklist">Checklist</a>
          <a href="#advice">Final advice</a>
        </nav>

        <h2 id="questions" className="guide-title">Part 1: 20 common junior interview questions and suggested answers</h2>
        <ol className="guide-questions">
          {questions.map((question, index) => (
            <li key={question.text}>
              <details className="coach-card" open={index === 0}>
                <summary><span>{index + 1}.</span> {question.text}</summary>
                {question.answer ? <p className="guide-answer">“{question.answer}”</p> : null}
                <p className="coach-tip"><b>Interview tip:</b> {question.tip}</p>
              </details>
            </li>
          ))}
        </ol>

        <h2 id="ask" className="guide-title">Part 2: Questions candidates should ask the interviewer</h2>
        <p className="guide-text">
          Many junior candidates prepare only for the interviewer's questions. An interview is also your chance to understand the company and the position.
          Choose the three or four questions most relevant to the position. You do not need to ask all 12.
        </p>
        <div className="table-wrap guide-table">
          <table>
            <thead><tr><th>No.</th><th>Question to ask</th><th>Why it matters</th></tr></thead>
            <tbody>
              {QUESTIONS_TO_ASK.map(([question, why], index) => (
                <tr key={question}><td>{index + 1}</td><td>{question}</td><td>{why}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="introduce" className="guide-title">Part 3: How to introduce yourself professionally</h2>
        <p className="guide-text">The first impression matters. Practise a short introduction before you attend an interview.</p>
        <blockquote className="coach-card guide-quote">
          <p>Good morning, and thank you for inviting me to this interview.</p>
          <p>My name is [Full Name]. I recently completed my [Qualification] at [Institution]. I am interested in building my career in [Industry/Field].</p>
          <p>I consider myself a hardworking, responsible and adaptable individual. Through my academic experience and personal development, I have gained skills in communication, teamwork, problem-solving and time management.</p>
          <p>I am now looking for an opportunity where I can apply what I have learned, gain practical experience and contribute to the organisation while developing professionally.</p>
        </blockquote>

        <h2 id="mistakes" className="guide-title">Part 4: Interview mistakes junior candidates must avoid</h2>
        <div className="guide-grid">
          {MISTAKES.map(([mistake, fix], index) => (
            <article key={mistake} className="coach-card">
              <h3>{index + 1}. {mistake}</h3>
              <p>{fix}</p>
            </article>
          ))}
        </div>

        <h2 id="star" className="guide-title">Part 5: The STAR method for behavioural questions</h2>
        <p className="guide-text">Use the STAR method when a question asks for an example.</p>
        <div className="guide-star">
          {STAR.map(([letter, word, meaning]) => (
            <article key={letter} className="coach-card">
              <b>{letter}</b>
              <h3>{word}</h3>
              <p>{meaning}</p>
            </article>
          ))}
        </div>
        <p className="guide-text">
          No work experience yet? Use examples from university or college projects, internships and learnerships, volunteering, group assignments,
          leadership activities or personal projects.
        </p>

        <h2 id="checklist" className="guide-title">Part 6: Practical interview preparation checklist</h2>
        <div className="coach-card">
          <PrepChecklist items={CHECKLIST} />
        </div>

        <h2 id="advice" className="guide-title">Final advice to candidates</h2>
        <div className="guide-grid">
          {FINAL_ADVICE.map(([title, text], index) => (
            <article key={title} className="coach-card">
              <h3>{index + 1}. {title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <blockquote className="coach-card guide-quote guide-final">
          <p>
            You do not need to know everything to get your first job. You need to demonstrate that you are willing to learn, capable of taking
            responsibility and prepared to grow. Your first interview is not about proving that you are an expert; it is about showing the employer
            why you deserve an opportunity.
          </p>
        </blockquote>
        <div className="coach-cta">
          <Link className="btn" href="/interview-coaching?level=junior">Start a practice interview with Sam</Link>
          <Link className="btn ghost" href="/jobs">Browse jobs</Link>
        </div>
      </section>
    </PublicShell>
  );
}
