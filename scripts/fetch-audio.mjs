// Downloads the Chapter 1 audio listed in the manifest. Usage: node scripts/fetch-audio.mjs
import { mkdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const manifest = JSON.parse(
  await readFile(new URL("content/chapter-01/audio-manifest.json", root)),
);
const out = new URL("apps/web/public/audio/zh/", root);
await mkdir(out, { recursive: true });

let saved = 0;
const missing = [];
for (const f of manifest.files) {
  if (!f.url) {
    missing.push(f.id);
    continue;
  }
  const res = await fetch(f.url);
  if (!res.ok) throw new Error(`${f.id}: HTTP ${res.status} for ${f.url}`);
  await writeFile(new URL(f.file, out), Buffer.from(await res.arrayBuffer()));
  saved++;
}
console.log(`Saved ${saved} files. Still to record: ${missing.join(", ") || "none"}`);
