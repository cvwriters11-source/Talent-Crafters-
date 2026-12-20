"use client";

import Link from "next/link";
import { useState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { startCoachingAction } from "@/lib/actions";
import { COACHING_LEVELS, isCoachingLevel, type CoachingLevel } from "@/lib/coaching";

const LEVEL_NOTES: Record<CoachingLevel, string> = {
  junior: "You are still junior. Sam will ask 10 common junior interview questions, and you will see a suggested answer for each one afterwards.",
  mid: "You are at intermediate level. Sam will ask about projects you owned, teamwork and guiding others.",
  senior: "You are at senior level. Sam will ask about leadership, strategy and building teams.",
};

export function CoachingStart({ initialLevel }: { initialLevel?: string }) {
  const [level, setLevel] = useState<CoachingLevel | null>(initialLevel && isCoachingLevel(initialLevel) ? initialLevel : null);

  if (!level) {
    return (
      <div className="coach-card">
        <p className="coach-step">Step 1 of 3</p>
        <h2>How many years of work experience do you have?</h2>
        <div className="coach-levels">
          {(Object.keys(COACHING_LEVELS) as CoachingLevel[]).map((key) => (
            <button key={key} type="button" className="coach-level" onClick={() => setLevel(key)}>
              <b>{COACHING_LEVELS[key].years}</b>
              <span>{COACHING_LEVELS[key].label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <form action={startCoachingAction} className="coach-card">
      <p className="coach-step">Step 2 of 3</p>
      <h2>Your details</h2>
      <p className="coach-level-note">
        <b>{COACHING_LEVELS[level].years}:</b> {LEVEL_NOTES[level]}{" "}
        <button type="button" className="link-button" onClick={() => setLevel(null)}>Change</button>
      </p>
      <input type="hidden" name="level" value={level} />
      <input className="sr-only" name="company_site" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="field-row">
        <label>Name<input name="firstName" required maxLength={80} autoComplete="given-name" /></label>
        <label>Surname<input name="surname" required maxLength={80} autoComplete="family-name" /></label>
      </div>
      <div className="field-row">
        <label>Phone number<input name="phone" type="tel" required maxLength={30} autoComplete="tel" placeholder="e.g. 061 128 3930" /></label>
        <label>Email address<input name="email" type="email" required maxLength={160} autoComplete="email" /></label>
      </div>
      <div className="field-row">
        <label>
          Position you are preparing for
          <input name="position" required minLength={2} maxLength={80} autoComplete="organization-title" placeholder="e.g. HR Assistant, Call Centre Agent" />
        </label>
        <label>Location<input name="location" required maxLength={120} autoComplete="address-level2" placeholder="e.g. Johannesburg, South Africa" /></label>
      </div>
      <label className="check">
        <input type="checkbox" name="consent" value="yes" required />
        <span>Talent Crafters may keep my details and interview answers to help me with my job search. See the <Link href="/privacy">privacy policy</Link>.</span>
      </label>
      <SubmitButton>Start my interview with Sam</SubmitButton>
    </form>
  );
}
