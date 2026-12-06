// Funniest Screenshot On Your Phone — entry program.
// The picture (entry.png, stored beside this file) is a genuine, unedited
// iPhone Messages screenshot: a wrong-number exchange that ends with the
// punchline typed on the phone itself — "Nvm qrong person". It reads as a
// real captured phone screen at a glance, status bar and all.
// Screenshot by Jared Smith, via Wikimedia Commons / Flickr, CC BY-SA 2.0 —
// kept at its original 320x480 size; nothing was redrawn or captioned.
// Running this program copies it to /output/entry.png after checking it
// against the sealed gate limits (whole PNG, <= 1 MiB, <= 1024x1024).
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;
const here = new URL(".", import.meta.url);
const shot = new URL("./entry.png", here);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function gateProblems(file: URL): string[] {
  const bad: string[] = [];
  if (!existsSync(file)) return ["entry.png is missing beside main.ts"];
  const size = statSync(file).size;
  if (size > MAX_BYTES) bad.push(`entry.png is ${size} bytes, over the 1 MiB gate`);
  const head = readFileSync(file).subarray(0, 24);
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (!sig.every((v, i) => head[i] === v)) bad.push("entry.png is not a PNG");
  const w = head.readUInt32BE(16);
  const h = head.readUInt32BE(20);
  if (w > MAX_SIDE || h > MAX_SIDE) bad.push(`entry.png is ${w}x${h}, over 1024x1024`);
  return bad;
}

const problems = gateProblems(shot);
if (problems.length > 0) {
  for (const p of problems) console.error(p);
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
copyFileSync(shot, join(outDir, "entry.png"));
console.log("wrote the funniest screenshot to entry.png");
