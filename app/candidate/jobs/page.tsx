import Link from "next/link";
import { Dash } from "@/components/Dash";
import { JobDates } from "@/components/JobDates";
import { JobPlace } from "@/components/JobPlace";
import { requireUser } from "@/lib/auth";
import { catalogueSearch } from "@/lib/catalogue";
import { getCandidate } from "@/lib/repo";

export const dynamic = "force-dynamic";

export default async function CandidateJobs() {
  const user = await requireUser(["candidate"]);
  const profile = getCandidate(user.id);
  const jobs = (await catalogueSearch({ industry: profile?.career_field, pageSize: 24 })).rows;
  return (
    <Dash role={user.role} name={user.display_name || user.email} userId={user.id} title="Available jobs" path="/candidate/jobs">
      <p className="muted" style={{ marginBottom: "0.8rem" }}>Published vacancies in {profile?.career_field}. <Link href="/jobs">Search the full catalogue</Link>.</p>
      <div className="grid-3">
        {jobs.map((job) => (
          <Link key={job.id} href={`/jobs/${job.id}`} className="card job-card">
            <JobPlace company={job.company_name} city={job.city} country={job.country} location={job.location} />
            <h3>{job.title}</h3>
            <JobDates job={job} />
          </Link>
        ))}
      </div>
    </Dash>
  );
}
