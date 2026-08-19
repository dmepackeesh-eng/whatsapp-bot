import * as fs from "fs";
import * as path from "path";

// ─── FORM CONFIGURATION ──────────────────────────────────────────────────────
//
// To find the entry IDs for each field:
//  1. Open the form in a browser
//  2. Click the ⋮ menu (top-right) → "Get pre-filled link"
//  3. Fill dummy values for Name, Email, and Mobile, then click "Get Link"
//  4. The generated URL will look like:
//       ...viewform?usp=pp_url&entry.1234567890=DummyName
//                             &entry.9876543210=dummy@email.com
//                             &entry.1111111111=9999999999
//  5. Copy the entry.XXXXXXXXX values into the three fields below
//
const FORM_BASE_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScT1W_Prih835xeOVLSjcPKoUAbaz2CKKT2oqjz_Ip3sK31aw/viewform";

const FORM_ENTRY_IDS = {
  name:   process.env.FORM_ENTRY_NAME   ?? "entry.XXXXXXXXX", // ← set via env or replace
  email:  process.env.FORM_ENTRY_EMAIL  ?? "entry.YYYYYYYYY", // ← set via env or replace
  mobile: process.env.FORM_ENTRY_MOBILE ?? "entry.ZZZZZZZZZ", // ← set via env or replace
};

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface Participant {
  name: string;
  email: string;
  mobile: string;
}

// ─── URL GENERATOR ────────────────────────────────────────────────────────────
function generatePrefillUrl(p: Participant): string {
  const params = new URLSearchParams();
  params.set("usp", "pp_url");
  params.set(FORM_ENTRY_IDS.name, p.name);
  params.set(FORM_ENTRY_IDS.email, p.email);
  params.set(FORM_ENTRY_IDS.mobile, p.mobile);
  return `${FORM_BASE_URL}?${params.toString()}`;
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
function main() {
  const dataPath = path.join(__dirname, "data/participants.json");
  if (!fs.existsSync(dataPath)) {
    console.error(`❌ Data file not found: ${dataPath}`);
    console.error(
      "   Export Sheet 5 (columns J/K/L) from the spreadsheet as JSON"
    );
    process.exit(1);
  }

  const participants: Participant[] = JSON.parse(
    fs.readFileSync(dataPath, "utf8")
  );

  const configIncomplete =
    FORM_ENTRY_IDS.name.includes("XXXXXXXXX") ||
    FORM_ENTRY_IDS.email.includes("YYYYYYYYY") ||
    FORM_ENTRY_IDS.mobile.includes("ZZZZZZZZZ");

  if (configIncomplete) {
    console.warn("⚠️  Form entry IDs not configured yet.");
    console.warn(
      "   Run with env vars:  FORM_ENTRY_NAME=entry.123  FORM_ENTRY_EMAIL=entry.456  FORM_ENTRY_MOBILE=entry.789  npm run prefill"
    );
    console.warn("   Or edit FORM_ENTRY_IDS at the top of this file.\n");
    console.warn("   Generating links with placeholder IDs for preview...\n");
  }

  const rows = ["Name,Email,Mobile,Prefilled Form URL"];
  for (const p of participants) {
    const url = generatePrefillUrl(p);
    const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
    rows.push(`${q(p.name)},${q(p.email)},${q(p.mobile)},${q(url)}`);
  }

  const outputPath = path.join(__dirname, "../output/prefill_links.csv");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, rows.join("\n"), "utf8");

  console.log(`✅ Generated ${participants.length} prefilled links`);
  console.log(`📄 Saved to: ${outputPath}`);

  console.log("\n--- Preview (first 3) ---");
  for (const p of participants.slice(0, 3)) {
    console.log(`${p.name}: ${generatePrefillUrl(p)}`);
  }
}

main();
