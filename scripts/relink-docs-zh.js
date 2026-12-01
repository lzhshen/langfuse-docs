#!/usr/bin/env node
/*
  Rewrite links in content-zh/{docs,academy}/** that point at a translated page
  (`https://langfuse.com/docs/<path>`, `https://langfuse.com/academy/<path>`)
  into relative links between the translated files, and retarget in-page
  anchors (`](#english-heading)`) at the translated heading slug.

  A link is rewritten only when its target has a file under content-zh/. Links
  to pages outside the translation trees keep their URL. Anchors follow the
  heading they pointed at, so a link that named an English heading continues to
  land on the same heading after translation. Links may cross between the docs
  and academy trees.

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
  TREES,
  TREE_IDS,
  canonicalImage,
  canonicalLink,
  listMarkdownFiles,
  pageForTarget,
  relativeToAsset,
  sourceAnchorIndex,
  translatedSlugAt,
} = require("./lib/docs-zh-links.js");

const WRITE = process.argv.includes("--write");
const SHOW_DIFF = process.argv.includes("--diff");

const andere = new Map();
const filesByTree = new Map();
for (const id of TREE_IDS) {
  const outDir = TREES[id].outDir;
  const files = fs.existsSync(outDir) ? listMarkdownFiles(outDir) : [];
  filesByTree.set(id, files);
  for (const rel of files) andere.set(`${id}/${rel}`, rel);
}

const LINK = /\]\(([^)\s]+)\)/g;
const IMAGE = /!\[[^\]]*\]\(([^)\s]+)\)/g;

/** Blank out inline code so backticked examples never look like links. */
function maskInlineCode(line) {
  return line.replace(/`[^`]*`/g, (match) => " ".repeat(match.length));
}

/** Relative path from a page in `fromTree` to a page in `toTree`. */
function relativeTo(fromTree, fromRel, toTree, toRel) {
  return path.posix.relative(
    path.posix.dirname(`${fromTree}/${fromRel}`),
    `${toTree}/${toRel}`,
  );
}

/** The link for a canonical target as written in `rel`, or null. */
function reroutedLink(treeId, rel, url) {
  const canonical = canonicalLink(url, rel, treeId);
  const page = pageForTarget(canonical.target);
  if (!page) return null;
  if (!andere.has(`${page.tree}/${page.rel}`)) return null;

  let fragment = canonical.fragment || null;
  if (fragment) {
    const heading = sourceAnchorIndex(page.tree, page.rel, fragment);
    // A stale English anchor has no heading to follow; keep it as written so
    // the translation reproduces the source link.
    if (heading !== -1)
      fragment = translatedSlugAt(page.tree, page.rel, heading) || fragment;
  }

  const targetPath =
    page.tree === treeId && page.rel === rel
      ? ""
      : relativeTo(treeId, rel, page.tree, page.rel);
  if (!fragment) return targetPath || path.posix.basename(rel);
  return targetPath ? `${targetPath}#${fragment}` : `#${fragment}`;
}

let changedFiles = 0;
let rewritten = 0;
let kept = 0;
const samples = [];

for (const id of TREE_IDS) {
  for (const rel of filesByTree.get(id) || []) {
    const file = path.join(TREES[id].outDir, rel);
    const lines = fs.readFileSync(file, "utf8").split("\n");
    let fenced = false;
    let dirty = false;

    const next = lines.map((line) => {
      if (line.trimStart().startsWith("```")) {
        fenced = !fenced;
        return line;
      }
      if (fenced || !line.includes("](")) return line;

      const masked = maskInlineCode(line);
      const edits = [];
      for (const match of masked.matchAll(LINK)) {
        if (masked[match.index - 1] === "!") continue;
        const url = match[1];
        const link = reroutedLink(id, rel, url);
        if (link === null) {
          if (TREE_IDS.some((treeId) => url.startsWith(TREES[treeId].url)))
            kept += 1;
          continue;
        }
        if (link === url) continue;
        const start = match.index + 2;
        edits.push({ start, end: start + url.length, link });
      }
      if (!edits.length) return line;

      let result = line;
      for (const edit of edits.reverse()) {
        result =
          result.slice(0, edit.start) + edit.link + result.slice(edit.end);
        rewritten += 1;
      }
      dirty = true;
      if (SHOW_DIFF && samples.length < 40) samples.push({ rel, line, result });
      return result;
    });

    // Images carry their target at the end of a block that may wrap across
    // lines (alt text), so they are rewritten over the whole prose block,
    // skipping fenced code so sample markup is never touched.
    const segments = next.join("\n").split(/(^```[\s\S]*?^```)/m);
    const body = segments
      .map((segment) => {
        if (segment.startsWith("```")) return segment;
        const masked = maskInlineCode(segment);
        let result = "";
        let cursor = 0;
        for (const match of masked.matchAll(IMAGE)) {
          const url = match[1];
          const local = relativeToAsset(id, rel, url);
          if (local === null || local === url) continue;
          const at = match.index + match[0].length - url.length - 1;
          result += segment.slice(cursor, at) + local;
          cursor = at + url.length;
          rewritten += 1;
          dirty = true;
          if (SHOW_DIFF && samples.length < 40)
            samples.push({
              rel,
              line: segment.slice(match.index, at + url.length),
              result: local,
            });
        }
        return cursor > 0 ? result + segment.slice(cursor) : segment;
      })
      .join("");
    const finalLines = body.split("\n");

    if (dirty) {
      changedFiles += 1;
      if (WRITE) fs.writeFileSync(file, finalLines.join("\n"), "utf8");
    }
  }
}

console.log(
  `${WRITE ? "wrote" : "dry-run"}: ${changedFiles} file(s), ${rewritten} link(s) rewritten, ${kept} absolute link(s) left alone`,
);
for (const sample of samples) {
  console.log(`\n${sample.rel}\n- ${sample.line}\n+ ${sample.result}`);
}
