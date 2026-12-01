#!/usr/bin/env node
/*
  Rewrite links in content-zh/workshop/** that point at a page with a
  translation into relative `.md` links inside the translation tree.

  - `/workshop/...` routes resolve to the matching file under content-zh/workshop.
    Folder routes fall back to their index page (`learner` → `learner/00-setup.md`),
    mirroring the site redirect.
  - `https://langfuse.com/docs/...` resolves to `../docs/...` when
    content-zh/docs holds that translation.
  - Every other URL is left alone.

  Relative links already in place are left alone, so the script is idempotent.

  Usage:
    node scripts/relink-workshop-zh.js            # report what would change
    node scripts/relink-workshop-zh.js --write    # apply
*/

const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "content-zh", "workshop");
const DOCS_ZH_DIR = path.join(ROOT, "content-zh", "docs");
const DOCS_URL = "https://langfuse.com/docs";
const WORKSHOP_PREFIX = "/workshop";
const DEFAULT_CHAPTER = "00-setup";

const WRITE = process.argv.includes("--write");
const LINK = /\]\(([^)\s]+)\)/g;

function listMarkdown(dir, base = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listMarkdown(full, base));
    else if (entry.name.endsWith(".md") && !entry.name.startsWith("_"))
      out.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return out.sort();
}

/** Relative link from `rel` to `target`, both relative to OUT_DIR. */
function relativeTo(rel, target) {
  return path.posix.relative(path.posix.dirname(rel), target) || target;
}

function existsInWorkshop(target) {
  return fs.existsSync(path.join(OUT_DIR, target));
}

/** Map a `/workshop/<rest>` route to a file in the zh tree. */
function workshopFileFor(rest) {
  const clean = rest.replace(/^\/+|\/+$/g, "");
  if (!clean) return "index.md";
  if (existsInWorkshop(`${clean}.md`)) return `${clean}.md`;
  if (existsInWorkshop(`${clean}/index.md`)) return `${clean}/index.md`;
  if (clean === "learner" || clean === "instructor")
    return `${clean}/${DEFAULT_CHAPTER}.md`;
  return null;
}

function docsFileFor(rest) {
  const clean = rest.replace(/^\/+|\/+$/g, "");
  const candidates = clean
    ? [`${clean}.md`, `${clean}/index.md`]
    : ["index.md", "docs.md"];
  for (const candidate of candidates) {
    if (fs.existsSync(path.join(DOCS_ZH_DIR, candidate))) return candidate;
  }
  return null;
}

function reroutedLink(rel, url) {
  if (
    !/^[a-z][a-z0-9+.-]*:/i.test(url) &&
    !url.startsWith("/") &&
    !url.startsWith("#")
  ) {
    // A relative link may have been written with the wrong depth (for example
    // `../docs/...` from a nested page). Recompute it against the tree it
    // names when the current path does not resolve.
    const target = path.resolve(path.dirname(path.join(OUT_DIR, rel)), url);
    if (fs.existsSync(target)) return null;
    const posix = url.split("#")[0].split("/");
    const docsAt = posix.lastIndexOf("docs");
    const workshopAt = posix.lastIndexOf("workshop");
    const tree =
      docsAt === -1 && workshopAt === -1
        ? null
        : docsAt > workshopAt
          ? { root: DOCS_ZH_DIR, at: docsAt }
          : { root: OUT_DIR, at: workshopAt };
    if (!tree) return null;
    const rest = posix.slice(tree.at + 1).join("/");
    const file = path.join(tree.root, rest);
    if (!fs.existsSync(file)) return null;
    const fixed = path
      .relative(path.dirname(path.join(OUT_DIR, rel)), file)
      .split(path.sep)
      .join("/");
    return url.includes("#") ? `${fixed}#${url.split("#")[1]}` : fixed;
  }

  if (url.startsWith(WORKSHOP_PREFIX)) {
    const [rest, fragment = ""] = url.slice(WORKSHOP_PREFIX.length).split("#");
    const file = workshopFileFor(rest);
    if (!file) return null;
    const link = relativeTo(rel, file);
    return fragment ? `${link}#${fragment}` : link;
  }

  if (url.startsWith(DOCS_URL)) {
    const [rest, fragment = ""] = url.slice(DOCS_URL.length).split("#");
    const file = docsFileFor(rest);
    if (!file) return null;
    const target = path.join(
      DOCS_ZH_DIR,
      file === "docs.md" ? "index.md" : file,
    );
    const link = path
      .relative(path.dirname(path.join(OUT_DIR, rel)), target)
      .split(path.sep)
      .join("/");
    return fragment ? `${link}#${fragment}` : link;
  }

  return null;
}

const files = listMarkdown(OUT_DIR);
let changedFiles = 0;
let rewritten = 0;

for (const rel of files) {
  const file = path.join(OUT_DIR, rel);
  const raw = fs.readFileSync(file, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  let fenced = false;
  let dirty = false;

  const next = lines.map((line) => {
    if (line.trimStart().startsWith("```")) {
      fenced = !fenced;
      return line;
    }
    if (fenced) return line;

    let result = line;
    const edits = [];
    for (const match of result.matchAll(LINK)) {
      if (result[match.index - 1] === "!") continue;
      const url = match[1];
      const link = reroutedLink(rel, url);
      if (link === null) continue;
      const start = match.index + 2;
      edits.push({ start, end: start + url.length, link });
    }
    if (!edits.length) return line;

    for (const edit of edits.reverse()) {
      result = result.slice(0, edit.start) + edit.link + result.slice(edit.end);
      rewritten += 1;
    }
    dirty = true;
    return result;
  });

  if (dirty) {
    changedFiles += 1;
    if (WRITE) fs.writeFileSync(file, next.join(eol), "utf8");
  }
}

console.log(
  `${WRITE ? "wrote" : "dry-run"}: ${changedFiles} file(s), ${rewritten} link(s) rewritten`,
);
