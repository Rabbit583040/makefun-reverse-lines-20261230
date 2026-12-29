import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";

// Reverse the lines of a file, byte for byte. Only LF (0x0a) ends a line,
// so CR, BOM, NUL and every other byte stays exactly where its line puts it.
// A final newline ends the last line (the empty piece after it is no line);
// a last line without a newline still gets one in the answer; an empty
// input gives an empty output.
function reverseLines(data: Buffer): Buffer {
  if (data.length === 0) return Buffer.alloc(0);
  const endsWithNewline = data[data.length - 1] === 0x0a;
  const starts: number[] = [0];
  let at = data.indexOf(0x0a);
  while (at !== -1) {
    starts.push(at + 1);
    at = data.indexOf(0x0a, at + 1);
  }
  if (endsWithNewline) starts.pop();
  const answer = Buffer.alloc(data.length + (endsWithNewline ? 0 : 1));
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
  return answer;
}

// The brief hands the program a path and takes standard output; the
// make.fun grader starts it with no argument, reads the one /input/*.in
// file and takes /output/<id>.out. Support both, exactly as specified.
if (process.argv[2]) {
  process.stdout.write(reverseLines(readFileSync(process.argv[2])));
} else {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const file = readdirSync(inputDir).find((name) => name.endsWith(".in"));
  if (!file) throw new Error("no input file");
  const answer = reverseLines(readFileSync(inputDir + "/" + file));
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputDir + "/" + file.replace(/\.in$/, ".out"), answer);
}
