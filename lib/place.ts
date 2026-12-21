const COUNTRY_CODES: Record<string, string> = {
  "south africa": "ZA",
  botswana: "BW",
  zimbabwe: "ZW",
  eswatini: "SZ",
  swaziland: "SZ",
  lesotho: "LS",
  namibia: "NA",
  zambia: "ZM",
  mozambique: "MZ",
  malawi: "MW",
  nigeria: "NG",
  kenya: "KE",
  ghana: "GH",
  uganda: "UG",
  tanzania: "TZ",
  rwanda: "RW",
  ethiopia: "ET",
  mauritius: "MU",
  egypt: "EG",
  morocco: "MA",
  "united kingdom": "GB",
  uk: "GB",
  ireland: "IE",
  germany: "DE",
  netherlands: "NL",
  france: "FR",
  "united states": "US",
  "united states of america": "US",
  usa: "US",
  canada: "CA",
  "united arab emirates": "AE",
  uae: "AE",
  australia: "AU",
  "new zealand": "NZ",
  india: "IN",
  singapore: "SG",
  argentina: "AR",
  mexico: "MX",
};

function clean(value?: string | null) {
  return (value || "").replace(/\s+/g, " ").trim();
}

function usableCity(city: string) {
  const key = city.toLowerCase();
  return Boolean(city) && key !== "job" && key !== "remote" && key !== "remote job";
}

export function countryCode(country: string) {
  const key = clean(country).toLowerCase();
  if (!key || key === "remote") return "";
  if (COUNTRY_CODES[key]) return COUNTRY_CODES[key];
  const first = key.split(",")[0]?.trim() || "";
  return COUNTRY_CODES[first] || "";
}

export function jobPlace(job: { city?: string | null; country?: string | null; location?: string | null }) {
  const city = clean(job.city);
  const country = clean(job.country);
  const location = clean(job.location);
  const parts: string[] = [];
  if (usableCity(city) && city.toLowerCase() !== country.toLowerCase()) parts.push(city);
  if (location && location.toLowerCase() !== country.toLowerCase() && !parts.some((part) => location.toLowerCase() === part.toLowerCase())) {
    if (parts.length && location.toLowerCase().includes(parts[0].toLowerCase())) parts[0] = location;
    else if (!parts.length) parts.push(location);
  }
  if (country && !parts.some((part) => part.toLowerCase() === country.toLowerCase() || part.toLowerCase().includes(country.toLowerCase()))) {
    parts.push(country);
  }
  return parts.join(", ") || "Location advertised in the listing";
}

export function jobFlagCountry(job: { city?: string | null; country?: string | null; location?: string | null }) {
  for (const value of [job.country, job.location, job.city]) {
    const text = clean(value);
    if (countryCode(text)) return text.split(",")[0].trim();
  }
  return "";
}
