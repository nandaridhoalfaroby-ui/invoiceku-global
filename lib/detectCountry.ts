import { countries } from "./data";

export type DetectedCountry = {
  country: (typeof countries)[number];
  source: "ip" | "timezone" | "language" | "default";
  countryName?: string;
};

const timezoneMap: Record<string, string> = {
  "Asia/Jakarta": "ID",
  "Asia/Makassar": "ID",
  "Asia/Jayapura": "ID",
  "Asia/Singapore": "SG",
  "Asia/Kuala_Lumpur": "MY",
  "Asia/Tokyo": "JP",
  "Asia/Shanghai": "CN",
  "Asia/Kolkata": "IN",
  "Asia/Dubai": "AE",
  "Europe/London": "GB",
  "Europe/Paris": "EU",
  "Europe/Berlin": "EU",
  "Europe/Amsterdam": "EU",
  "Australia/Sydney": "AU",
  "Australia/Melbourne": "AU",
  "America/New_York": "US",
  "America/Chicago": "US",
  "America/Denver": "US",
  "America/Los_Angeles": "US",
};

function findCountry(code: string) {
  return countries.find((c) => c.code === code);
}

export async function detectUserCountry(): Promise<DetectedCountry> {
  try {
    const res = await fetch("https://ipapi.co/json/");
    const data = await res.json();

    const euCountries = [
      "DE", "FR", "NL", "ES", "IT", "BE", "AT",
      "PL", "SE", "NO", "DK", "FI", "PT", "IE",
    ];

    const code = euCountries.includes(data.country_code)
      ? "EU"
      : data.country_code;

    const country = findCountry(code);

    if (country) {
      return { country, source: "ip", countryName: data.country_name };
    }
  } catch {}

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const codeFromTimezone = timezoneMap[timezone];

  if (codeFromTimezone) {
    const country = findCountry(codeFromTimezone);
    if (country) return { country, source: "timezone" };
  }

  const codeFromLanguage = navigator.language
    .split("-")[1]
    ?.toUpperCase();

  if (codeFromLanguage) {
    const country = findCountry(codeFromLanguage);
    if (country) return { country, source: "language" };
  }

  return { country: countries[0], source: "default" };
}