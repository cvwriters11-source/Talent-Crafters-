import { countryCode, jobFlagCountry, jobPlace } from "@/lib/place";

export function JobPlace({
  company,
  city,
  country,
  location,
}: {
  company?: string | null;
  city?: string | null;
  country?: string | null;
  location?: string | null;
}) {
  const place = jobPlace({ city, country, location });
  const flagCountry = jobFlagCountry({ city, country, location });
  const flag = countryCode(flagCountry);
  return (
    <p className="job-place">
      {flag ? <img className="flag" src={`https://flagcdn.com/w40/${flag.toLowerCase()}.png`} alt="" width={22} height={16} /> : null}
      {company ? <span>{company}</span> : null}
      <span className="job-where">{place}</span>
    </p>
  );
}
