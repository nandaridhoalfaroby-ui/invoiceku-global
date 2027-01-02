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

// Norwegia bukan anggota EU, jadi tidak masuk daftar ini.
const EU_CODES = new Set([
  "DE", "FR", "NL", "ES", "IT", "BE", "AT",
  "PL", "SE", "DK", "FI", "PT", "IE",
]);

function findCountry(code: string) {
  return countries.find((c) => c.code === code);
}

export async function detectUserCountry(): Promise<DetectedCountry> {
  // Lokal dulu: tidak mengirim apa pun ke server mana pun.
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const codeFromTimezone = timezoneMap[timezone];

  if (codeFromTimezone) {
    const country = findCountry(codeFromTimezone);
    if (country) return { country, source: "timezone" };
  }

  const language = typeof navigator !== "undefined" ? navigator.language : "";
  const codeFromLanguage = language.split("-")[1]?.toUpperCase();

  if (codeFromLanguage) {
    const country = findCountry(EU_CODES.has(codeFromLanguage) ? "EU" : codeFromLanguage);
    if (country) return { country, source: "language" };
  }

  // Cadangan terakhir: IP pengunjung terkirim ke ipapi.co.
  try {
    const res = await fetch("https://ipapi.co/json/", {
      signal: AbortSignal.timeout(2500),
      referrerPolicy: "no-referrer",
    });
    if (!res.ok) throw new Error(String(res.status));
    const data: unknown = await res.json();

    const raw =
      data && typeof data === "object" && "country_code" in data
        ? (data as { country_code?: unknown }).country_code
        : undefined;
    const code = typeof raw === "string" && /^[A-Z]{2}$/.test(raw) ? raw : undefined;

    if (code) {
      const country = findCountry(EU_CODES.has(code) ? "EU" : code);
      const rawName =
        data && typeof data === "object" && "country_name" in data
          ? (data as { country_name?: unknown }).country_name
          : undefined;
      if (country) {
        return {
          country,
          source: "ip",
          countryName: typeof rawName === "string" ? rawName.slice(0, 80) : undefined,
        };
      }
    }
  } catch {
    // Diam saja, jatuh ke default di bawah.
  }

  return { country: countries[0], source: "default" };
}