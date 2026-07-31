import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const manualPath = path.join(
  __dirname,
  "extracted",
  "lab-manual.txt"
);

const outputPath = path.join(
  __dirname,
  "extracted",
  "labs-1-5.txt"
);

if (!fs.existsSync(manualPath)) {
  console.error(`Manual not found: ${manualPath}`);
  process.exit(1);
}

const manualText = fs.readFileSync(manualPath, "utf8");

const startMatch = manualText.match(
  /Lab\s*1\.\s*Introduction to the Digital Logic Lab/i
);

const endMatch = manualText.match(
  /Lab\s*6\.\s*K-Maps/i
);

if (!startMatch || startMatch.index === undefined) {
  console.error("Could not locate the beginning of Lab 1.");
  process.exit(1);
}

if (!endMatch || endMatch.index === undefined) {
  console.error("Could not locate the beginning of Lab 6.");
  process.exit(1);
}

const labsOneThroughFive = manualText
  .slice(startMatch.index, endMatch.index)
  .trim();

fs.writeFileSync(
  outputPath,
  labsOneThroughFive,
  "utf8"
);

console.log("Created: extracted/labs-1-5.txt");
console.log(
  `Extracted ${labsOneThroughFive.length.toLocaleString()} characters.`
);
