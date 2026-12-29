import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const file = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!file) throw new Error("no input file");
// Work on raw bytes: only LF (0x0a) ends a line, so CR, BOM, NUL and every
// other byte stays exactly where its line puts it.
const data = readFileSync(inputDir + "/" + file);
let answer: Buffer;
if (data.length === 0) {
  answer = Buffer.alloc(0);
} else {
  const endsWithNewline = data[data.length - 1] === 0x0a;
  const starts: number[] = [0];
  let at = data.indexOf(0x0a);
  while (at !== -1) {
    starts.push(at + 1);
    at = data.indexOf(0x0a, at + 1);
  }
  // A final newline ends the last line; the empty piece after it is no line.
  if (endsWithNewline) starts.pop();
  answer = Buffer.alloc(data.length + (endsWithNewline ? 0 : 1));
  let offset = 0;
  for (let i = starts.length - 1; i >= 0; i--) {
    const start = starts[i];
    const end =
      i + 1 < starts.length
        ? starts[i + 1] - 1
        : endsWithNewline
          ? data.length - 1
          : data.length;
    data.copy(answer, offset, start, end);
    offset += end - start;
    answer[offset++] = 0x0a;
  }
}
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputDir + "/" + file.replace(/\.in$/, ".out"), answer);
