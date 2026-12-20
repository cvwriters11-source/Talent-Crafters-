import { Dash } from "@/components/Dash";
import { requireUser } from "@/lib/auth";
import { COACHING_LEVELS, isCoachingLevel } from "@/lib/coaching";
import { listCoachingSessions } from "@/lib/repo";

export const dynamic = "force-dynamic";

export default async function CoachingAdminPage() {
  const user = await requireUser(["admin", "super_admin"]);
  const rows = listCoachingSessions();
  return (
    <Dash role={user.role} name={user.display_name || user.email} userId={user.id} title="Interview coaching" path="/admin/coaching">
      <p className="muted" style={{ marginBottom: "0.8rem" }}>
        People who practised with Sam on the <a href="/interview-coaching">interview coaching page</a>. Contact them to help with their job search.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Person</th><th>Contact</th><th>Position</th><th>Location</th><th>Level</th><th>Score</th><th>Started</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td><a href={`/interview-coaching/${row.id}`} target="_blank" rel="noopener noreferrer">{row.first_name} {row.surname}</a></td>
                <td><a href={`tel:${row.phone}`}>{row.phone}</a><br /><a href={`mailto:${row.email}`}>{row.email}</a></td>
                <td>{row.position || "—"}</td>
                <td>{row.location}</td>
                <td>{isCoachingLevel(row.level) ? `${COACHING_LEVELS[row.level].label} (${COACHING_LEVELS[row.level].years})` : row.level}</td>
                <td>{row.completed_at ? `${row.score ?? 0}%` : <span className="muted">Not finished</span>}</td>
                <td>{row.created_at}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="muted">Nobody has practised with Sam yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Dash>
  );
}
