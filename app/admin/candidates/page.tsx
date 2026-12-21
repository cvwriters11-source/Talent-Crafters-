import { Dash } from "@/components/Dash";
import { Flash } from "@/components/Flash";
import { deleteCandidateAction, setAccountStatusAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { STATUS_LABELS } from "@/lib/constants";
import { listUsers } from "@/lib/repo";

export const dynamic = "force-dynamic";

export default async function CandidatesAdmin({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const user = await requireUser(["admin", "super_admin"]);
  const query = await searchParams;
  const people = listUsers("candidate");
  return (
    <Dash role={user.role} name={user.email} userId={user.id} title="Candidates" path="/admin/candidates">
      <Flash notice={query.notice} error={query.error} />
      <div className="table-wrap people-table">
        <table>
          <thead><tr><th>Name</th><th>Phone or email</th><th>Field</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.id}>
                <td data-label="Name">{person.full_name}</td>
                <td data-label="Phone or email">{person.phone || person.email}</td>
                <td data-label="Field">{person.career_field}</td>
                <td data-label="Status"><span className={`pill ${person.status}`}>{STATUS_LABELS[person.status]}</span></td>
                <td data-label="Actions">
                  <div className="row-actions">
                    <form action={setAccountStatusAction} className="row-actions">
                      <input type="hidden" name="userId" value={person.id} />
                      <button className="btn small" name="status" value="active">Approve</button>
                      <button className="btn small ghost" name="status" value="rejected">Reject</button>
                      <button className="btn small ghost" name="status" value="suspended">Suspend</button>
                    </form>
                    <details className="delete-person">
                      <summary className="btn small danger">Delete</summary>
                      <form action={deleteCandidateAction}>
                        <input type="hidden" name="userId" value={person.id} />
                        <label>Type DELETE to remove this person and their CV
                          <input name="confirm" required autoComplete="off" />
                        </label>
                        <button className="btn small danger">Remove person</button>
                      </form>
                    </details>
                  </div>
                </td>
              </tr>
            ))}
            {people.length === 0 && <tr><td colSpan={5} className="muted">No candidates yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Dash>
  );
}
