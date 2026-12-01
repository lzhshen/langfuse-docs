#!/usr/bin/env node
/*
  Rewrite links in content-zh/docs/** that point at a translated page
  (`https://langfuse.com/docs/<path>`) into relative links between the
  translated files.

  A link is rewritten only when its target has a file under content-zh/docs/. Links to
  pages outside the translation tree keep their URL. Anchors follow the heading
  they pointed at, so a cross-page link that named an English heading continues
  to land on the same heading after translation.

  Relative links that are already in place are left alone, so the script is
  idempotent and safe to rerun after adding pages.

  Usage:
    node scripts/relink-docs-zh.js            # report what would change
    node scripts/relink-docs-zh.js --write    # apply
    node scripts/relink-docs-zh.js --diff     # print a sample of the changes
*/

const fs = require("fs");
const path = require("path");
const {
  DOCS_URL,
  OUT_DIR,
  listMarkdownFiles,
  sourceAnchorIndex,
  translatedSlugAt,
} = require("./lib/docs-zh-links.js");

const WRITE = process.argv.includes("--write");
const SHOW_DIFF = process.argv.includes("--diff");

const files = listMarkdownFiles(OUT_DIR);
const fileSet = new Set(files);

const ABSOLUTE_DOCS = new RegExp(
  `^${DOCS_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(/.*)?$`,
);
const LINK = /\]\(([^)\s]+)\)/g;

/** Blank out inline code so backticked examples never look like links. */
function maskInlineCode(line) {
  return line.replace(/`[^`]*`/g, (match) => " ".repeat(match.length));
}

/** Relative path from `rel` to `target` within content-zh/docs. */
function relativeTo(rel, target) {
  return path.posix.relative(path.posix.dirname(rel), target);
}

/** The link for `target` as written in `rel`, or null when not applicable. */
function reroutedLink(rel, url) {
  const match = url.match(ABSOLUTE_DOCS);
  if (!match) return null;
  const [pathPart, anchor] = (match[1] || "").replace(/^\/+/, "").split("#");
  const target = pathPart.replace(/\/+$/, "");
  if (!target) return null;
  const targetFile = `${target}.md`;
  if (!fileSet.has(targetFile)) return null;
  if (targetFile === rel && !anchor) return null;

  let fragment = anchor || "";
  if (anchor) {
    const heading = sourceAnchorIndex(targetFile, anchor);
    // A stale English anchor has no heading to follow; keep it as written so
    // the translation reproduces the source link.
    if (heading !== -1)
      fragment = translatedSlugAt(targetFile, heading) || anchor;
  }

  const targetPath = targetFile === rel ? "" : relativeTo(rel, targetFile);
  if (!fragment) return targetPath;
  return targetPath ? `${targetPath}#${fragment}` : `#${fragment}`;
}

let changedFiles = 0;
let rewritten = 0;
let kept = 0;
const samples = [];

for (const rel of files) {
  const file = path.join(OUT_DIR, rel);
  const lines = fs.readFileSync(file, "utf8").split("\n");
  let fenced = false;
  let dirty = false;

  const next = lines.map((line) => {
    if (line.trimStart().startsWith("```")) {
      fenced = !fenced;
      return line;
    }
    if (fenced || !line.includes(DOCS_URL)) return line;

    const masked = maskInlineCode(line);
    const edits = [];
    for (const match of masked.matchAll(LINK)) {
      if (masked[match.index - 1] === "!") continue;
      const url = match[1];
      const link = reroutedLink(rel, url);
      if (link === null) {
        if (ABSOLUTE_DOCS.test(url)) kept += 1;
        continue;
      }
      const start = match.index + 2;
      edits.push({ start, end: start + url.length, link });
    }
    if (!edits.length) return line;

    let result = line;
    for (const edit of edits.reverse()) {
      result = result.slice(0, edit.start) + edit.link + result.slice(edit.end);
      rewritten += 1;
    }
    dirty = true;
    if (SHOW_DIFF && samples.length < 40) samples.push({ rel, line, result });
    return result;
  });

  if (dirty) {
    changedFiles += 1;
    if (WRITE) fs.writeFileSync(file, next.join("\n"), "utf8");
  }
}

console.log(
  `${WRITE ? "wrote" : "dry-run"}: ${changedFiles} file(s), ${rewritten} link(s) rewritten, ${kept} absolute link(s) left alone`,
);
for (const sample of samples) {
  console.log(`\n${sample.rel}\n- ${sample.line}\n+ ${sample.result}`);
}
