/**
 * Run this ONCE on a machine with internet access to auto-detect the Google
 * Form entry IDs and write them to scripts/data/formConfig.json.
 *
 * Usage:
 *   npx ts-node --transpile-only scripts/detectEntryIds.ts
 *
 * What it does:
 *   1. Fetches the form HTML from Google
 *   2. Parses out all entry.XXXXXXXXX field IDs and their labels
 *   3. Matches them to Name / Email / Mobile fields
 *   4. Saves scripts/data/formConfig.json (gitignored)
 *   5. generatePrefillLinks.ts then reads the config automatically
 */

import * as https from "https";
import * as fs from "fs";
import * as path from "path";

const FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScT1W_Prih835xeOVLSjcPKoUAbaz2CKKT2oqjz_Ip3sK31aw/viewform";

function fetch(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": "Mozilla/5.0" } }, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          resolve(fetch(res.headers.location!));
          return;
        }
        let data = "";
        res.on("data", (d) => (data += d));
        res.on("end", () => resolve(data));
      })
      .on("error", reject);
  });
}

async function main() {
  console.log("⬇️  Fetching form…");
  const html = await fetch(FORM_URL);

  // Google embeds form config as a JS array inside FB_PUBLIC_LOAD_DATA_
  const match = html.match(/FB_PUBLIC_LOAD_DATA_\s*=\s*(\[.+?\]);\s*<\/script>/s);
  if (!match) {
    console.error("❌ Could not find FB_PUBLIC_LOAD_DATA_ in form HTML.");
    process.exit(1);
  }

  let formData: unknown;
  try {
    formData = JSON.parse(match[1]);
  } catch {
    console.error("❌ Failed to parse form data JSON.");
    process.exit(1);
  }

  // The form fields live at formData[1][1] — an array of field descriptors
  const fields: { label: string; entryId: string }[] = [];
  const items = (formData as unknown[][])[1]?.[1] as unknown[][];
  if (!Array.isArray(items)) {
    console.error("❌ Unexpected form data structure.");
    process.exit(1);
  }

  for (const item of items) {
    const arr = item as unknown[];
    const label: string = arr[1] as string;
    const inputGroup = arr[4] as unknown[][];
    if (!Array.isArray(inputGroup)) continue;
    for (const input of inputGroup) {
      const inp = input as unknown[];
      const entryId: number = inp[0] as number;
      if (typeof entryId === "number") {
        fields.push({ label, entryId: `entry.${entryId}` });
      }
    }
  }

  console.log("\n🔍 Detected fields:");
  fields.forEach((f) => console.log(`  ${f.entryId}  ← "${f.label}"`));

  // Auto-match Name / Email / Mobile
  const lc = (s: string) => s.toLowerCase();
  const nameField = fields.find(
    (f) =>
      lc(f.label).includes("name") &&
      !lc(f.label).includes("email") &&
      !lc(f.label).includes("whatsapp") &&
      !lc(f.label).includes("phone") &&
      !lc(f.label).includes("mobile")
  );
  const emailField = fields.find((f) => lc(f.label).includes("email"));
  const mobileField = fields.find(
    (f) =>
      lc(f.label).includes("mobile") ||
      lc(f.label).includes("whatsapp") ||
      lc(f.label).includes("phone")
  );

  if (!nameField || !emailField || !mobileField) {
    console.warn("\n⚠️  Could not auto-match all three fields. Please check above and set manually.");
    console.warn(`   Name   field: ${nameField?.entryId ?? "NOT FOUND"}`);
    console.warn(`   Email  field: ${emailField?.entryId ?? "NOT FOUND"}`);
    console.warn(`   Mobile field: ${mobileField?.entryId ?? "NOT FOUND"}`);
    process.exit(1);
  }

  const config = {
    name: nameField.entryId,
    email: emailField.entryId,
    mobile: mobileField.entryId,
  };

  const configPath = path.join(__dirname, "data/formConfig.json");
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2), "utf8");

  console.log("\n✅ Entry IDs saved to scripts/data/formConfig.json:");
  console.log(`   Name   → ${config.name}`);
  console.log(`   Email  → ${config.email}`);
  console.log(`   Mobile → ${config.mobile}`);
  console.log("\n▶️  Now run: npm run prefill");
}

main().catch(console.error);
