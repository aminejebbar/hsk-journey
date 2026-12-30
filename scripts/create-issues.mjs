// Creates GitHub milestones and issues from docs/ROADMAP.md. Needs `gh auth login`.
// Usage: node scripts/create-issues.mjs [--dry-run]. Safe to run again.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const dry = process.argv.includes("--dry-run");
const gh = (...args) => execFileSync("gh", args, { encoding: "utf8" });
const list = (path, field) =>
  dry ? [] : gh("api", "--paginate", path, "--jq", `.[].${field}`).split("\n").filter(Boolean);

const roadmap = readFileSync(new URL("../docs/ROADMAP.md", import.meta.url), "utf8");
const milestones = list("repos/{owner}/{repo}/milestones?state=all&per_page=100", "title");
const issues = list("repos/{owner}/{repo}/issues?state=all&per_page=100", "title");

let milestone;
let created = 0;
for (const line of roadmap.split("\n")) {
  const head = line.match(/^## (M\d+: .+)$/);
  if (head) {
    milestone = head[1];
    if (!dry && !milestones.includes(milestone))
      gh("api", "repos/{owner}/{repo}/milestones", "-f", `title=${milestone}`);
    continue;
  }
  const task = line.match(/^- \*\*(M\d+\.\d+)\*\* (.+)$/);
  if (!task) continue;
  const title = `${task[1]} ${task[2]}`;
  if (issues.includes(title)) continue;
  if (dry) console.log(`[${milestone}] ${title}`);
  else
    gh(
      "issue",
      "create",
      "--title",
      title,
      "--milestone",
      milestone,
      "--body",
      "See docs/ROADMAP.md.",
    );
  created++;
}
console.log(`${dry ? "Would create" : "Created"} ${created} issues.`);
