import * as fs from "node:fs";
import * as path from "node:path";

// CSV column count by the brief's scanner, one pass over the raw bytes.
// Only three bytes mean anything: LF (10) ends a line, the double-quote
// (34) toggles the inside-quotes flag, and a comma (44) outside quotes
// ends a field. A doubled double-quote inside quotes is one literal
// quote and leaves the flag on. Every other byte, including the bytes
// of multi-byte UTF-8 characters, a byte-order mark and NUL, is inert,
// so scanning bytes gives the same counts as scanning characters.
const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inputName = fs
  .readdirSync(inputDir)
  .filter((name) => name.endsWith(".in"))
  .sort()[0];
const data = fs.readFileSync(path.join(inputDir, inputName));

const counts: number[] = [];
const length = data.length;
let fields = 1;
let insideQuotes = false;

for (let i = 0; i < length; i++) {
  const byte = data[i];
  if (byte === 10) {
    // LF: the line ends, the next line starts outside quotes.
    counts.push(fields);
    fields = 1;
    insideQuotes = false;
  } else if (byte === 34) {
    if (insideQuotes && data[i + 1] === 34) {
      // Doubled double-quote inside quotes: one literal quote.
      i++;
    } else {
      insideQuotes = !insideQuotes;
    }
  } else if (byte === 44 && !insideQuotes) {
    fields++;
  }
}

fs.mkdirSync(outputDir, { recursive: true });
const outputName = inputName.slice(0, -3) + ".out";
fs.writeFileSync(
  path.join(outputDir, outputName),
  counts.length === 0 ? "" : counts.join("\n") + "\n",
);
