#!/usr/bin/env node
/*
  Structural verification for content-zh/docs/** against the English snapshot in
  public/md-src/**.

  A translation may rewrite prose, but it must not change the page's skeleton:
  heading levels, fenced code blocks and their info strings, fenced code
  contents, link targets, image targets, inline code spans, tables, and JSX tag
  order. This script compares both files on those axes and fails loudly.

  Links to other docs pages are compared by the page they point at, not by
  spelling: content-zh/docs uses relative links between translated files, and an
  anchor must follow the heading it pointed at (see scripts/lib/docs-zh-links.js).

  Usage:
    node scripts/verify-docs-zh.js                 # check every translated file
    node scripts/verify-docs-zh.js content-zh/docs/a.md …  # check specific files

  Exit code 1 on any problem.
*/

const fs = require("fs");
const path = require("path");
const {
  canonicalLink,
  pageForTarget,
  sourceAnchorIndex,
  translatedSlugAt,
} = require("./lib/docs-zh-links.js");

const ROOT = process.cwd();
// content-zh/docs/ mirrors the /docs URL space: content-zh/docs/observability/overview.md
// is the translation of public/md-src/docs/observability/overview.md, and
// content-zh/docs/index.md is the translation of the /docs landing page,
// public/md-src/docs.md.
const SRC_DIR = path.join(ROOT, "public", "md-src", "docs");
const LANDING_SOURCE = path.join(ROOT, "public", "md-src", "docs.md");
const OUT_DIR = path.join(ROOT, "content-zh", "docs");

/** Map an output-relative path to its English source file. */
function sourceFor(rel) {
  return rel === "index.md" ? LANDING_SOURCE : path.join(SRC_DIR, rel);
}

// Artifacts of the md-src conversion: a `<div className="…">` whose class
// string is split across lines leaves the tail of the attribute behind.
const ARTIFACT_LINE = /^[a-z0-9[\]&>.:\- ]*"\>$|^\s*h2\]:mt-6 \[&>h2\]:mb-4">$/;
const AGENT_FOOTER = "<!-- agent-instructions -->";

/** Split into fenced / unfenced segments, preserving the fence markers. */
function segments(text) {
  const out = [];
  let rest = text;
  while (rest.length) {
    const open = rest.indexOf("```");
    if (open === -1) {
      out.push({ fenced: false, text: rest });
      break;
    }
    if (open > 0) out.push({ fenced: false, text: rest.slice(0, open) });
    const afterOpen = rest.slice(open + 3);
    const close = afterOpen.indexOf("```");
    if (close === -1) {
      out.push({ fenced: true, text: rest.slice(open) });
      break;
    }
    const end = open + 3 + close + 3;
    out.push({ fenced: true, text: rest.slice(open, end) });
    rest = rest.slice(end);
  }
  return out;
}

/** Remove the agent footer and known conversion artifacts. */
function normalize(text) {
  const footerAt = text.indexOf(AGENT_FOOTER);
  let body = footerAt === -1 ? text : text.slice(0, footerAt);
  body = body
    .split("\n")
    .filter((line) => !ARTIFACT_LINE.test(line))
    .join("\n");
  return body
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd();
}

/** Frontmatter keys in order, plus the body. */
function splitFrontmatter(text) {
  if (!text.startsWith("---")) return { keys: [], body: text };
  const end = text.indexOf("\n---", 3);
  if (end === -1) return { keys: [], body: text };
  const keys = text
    .slice(3, end)
    .split("\n")
    .map((line) => line.match(/^([A-Za-z_][\w-]*):/))
    .filter(Boolean)
    .map((m) => m[1]);
  return { keys, body: text.slice(text.indexOf("\n", end + 1) + 1) };
}

/** Structural fingerprint of a Markdown page. */
function fingerprint(raw, rel) {
  const text = normalize(raw);
  const { keys, body } = splitFrontmatter(text);
  const parts = segments(body);

  const headings = [];
  const fences = [];
  const links = [];
  const images = [];
  const inlineCode = [];
  const jsxTags = [];
  const tables = [];

  for (const part of parts) {
    if (part.fenced) {
      const lines = part.text.split("\n");
      fences.push({
        info: lines[0].slice(3).trim(),
        body: lines.slice(1, -1).join("\n").trimEnd(),
      });
      continue;
    }
    const lines = part.text.split("\n");
    let tableCols = null;
    for (const line of lines) {
      const heading = line.match(/^(#{1,6})\s+(.*)$/);
      if (heading) headings.push(heading[1].length);

      if (/^\s*\|.*\|\s*$/.test(line)) {
        const cols = line
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|").length;
        if (tableCols === null) tableCols = [];
        tableCols.push(cols);
        continue;
      }
      if (tableCols) {
        tables.push(tableCols);
        tableCols = null;
      }

      for (const m of line.matchAll(/<([A-Za-z][A-Za-z0-9.]*)/g))
        jsxTags.push(m[1]);
      for (const m of line.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g))
        images.push(m[1]);
      for (const m of line.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)/g)) {
        // In-page anchors and links between docs pages are compared by the
        // page they point at plus the heading they target, not verbatim:
        // translating a heading changes its slug, and a link to another
        // translated page becomes a relative path.
        links.push({ href: m[1], ...canonicalLink(m[1], rel) });
      }
      const withoutLinks = line
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/<[^>]*>/g, " ");
      for (const m of withoutLinks.matchAll(/`([^`]+)`/g))
        inlineCode.push(m[1].trim());
    }
    if (tableCols) tables.push(tableCols);
  }

  return {
    keys,
    headings,
    fences,
    links,
    images,
    inlineCode,
    jsxTags,
    tables,
  };
}

function firstDiff(a, b) {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i += 1) {
    if (JSON.stringify(a[i]) !== JSON.stringify(b[i])) {
      return `index ${i}: source=${JSON.stringify(a[i])} translation=${JSON.stringify(b[i])}`;
    }
  }
  return null;
}

/** Prose lines that stayed entirely English. */
function untranslatedLines(raw) {
  const text = normalize(raw);
  const { body } = splitFrontmatter(text);
  const offenders = [];
  for (const part of segments(body)) {
    if (part.fenced) continue;
    for (const line of part.text.split("\n")) {
      // Attribute values of HTML/JSX tags are identifiers or literal UI
      // strings and must stay in English, so they never count as prose.
      const lineWithoutAttributes = line.replace(
        /\s[a-zA-Z][\w-]*=(?:"[^"]*"|'[^']*'|\{[^}]*\})/g,
        " ",
      );
      const stripped = lineWithoutAttributes
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/<[^>]*>/g, " ")
        .replace(/`[^`]*`/g, " ")
        .replace(/\|/g, " ")
        .trim();
      if (!stripped) continue;
      // JSX attribute lines (multi-line component props) hold identifiers and
      // label strings that must stay in English.
      if (/^\s*[{[]/.test(line)) continue;
      if (
        /\b(?:label|sections|filters|id|variant|className|src|name)\s*[:=]/.test(
          line,
        )
      )
        continue;
      const words = stripped.split(/\s+/).filter((w) => /[A-Za-z]/.test(w));
      if (words.length < 8) continue;
      if (/[\u4e00-\u9fff]/.test(stripped)) continue;
      offenders.push(stripped.slice(0, 110));
    }
  }
  return offenders;
}

function listMarkdown(dir, base = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listMarkdown(full, base));
    else if (entry.name.endsWith(".md") && !entry.name.startsWith("_")) {
      out.push(path.relative(base, full).split(path.sep).join("/"));
    }
  }
  return out;
}

// CI (scripts/check-middle-dot.js) bans literal escape spellings of the middle
// dot, so the character class is built from code points instead.
const MIDDLE_DOT = new RegExp(`[${String.fromCharCode(0xb7, 0x2219, 0x22c5)}]`);

function checkOne(rel, { quiet = false } = {}) {
  const englishPath = sourceFor(rel);
  const chinesePath = path.join(OUT_DIR, rel);
  const problems = [];

  if (!fs.existsSync(chinesePath)) {
    return [
      `${rel}: missing translation (expected ${path.relative(ROOT, chinesePath)})`,
    ];
  }
  if (!fs.existsSync(englishPath)) {
    return [`${rel}: no English source at ${path.relative(ROOT, englishPath)}`];
  }

  const english = fs.readFileSync(englishPath, "utf8");
  const chinese = fs.readFileSync(chinesePath, "utf8");
  const a = fingerprint(english, rel);
  const b = fingerprint(chinese, rel);

  if (a.keys.join(",") !== b.keys.join(",")) {
    problems.push(
      `frontmatter keys: source=[${a.keys}] translation=[${b.keys}]`,
    );
  }
  if (a.headings.join(",") !== b.headings.join(",")) {
    problems.push(
      `heading levels: source=[${a.headings}] translation=[${b.headings}]`,
    );
  }
  if (a.fences.length !== b.fences.length) {
    problems.push(
      `code blocks: source=${a.fences.length} translation=${b.fences.length}`,
    );
  } else {
    const infoDiff = firstDiff(
      a.fences.map((f) => f.info),
      b.fences.map((f) => f.info),
    );
    if (infoDiff) problems.push(`code block info strings: ${infoDiff}`);
    const bodyDiff = firstDiff(
      a.fences.map((f) => f.body),
      b.fences.map((f) => f.body),
    );
    if (bodyDiff) problems.push(`code block contents changed: ${bodyDiff}`);
  }
  const linkDiff = firstDiff(
    a.links.map((l) => l.target),
    b.links.map((l) => l.target),
  );
  if (linkDiff) problems.push(`link targets: ${linkDiff}`);
  for (const link of b.links) {
    // A relative link must name a file that exists in the translation tree,
    // otherwise the rewrite points at nothing.
    if (/^[a-z][a-z0-9+.-]*:/i.test(link.href) || link.href.startsWith("/"))
      continue;
    const page = pageForTarget(link.target);
    if (!page) {
      problems.push(`link ${link.href} resolves outside content-zh/docs`);
      continue;
    }
    if (!fs.existsSync(path.join(OUT_DIR, page))) {
      problems.push(`link ${link.href} points at missing page ${page}`);
    }
  }
  for (let i = 0; i < Math.min(a.links.length, b.links.length); i += 1) {
    const sourceLink = a.links[i];
    const link = b.links[i];
    if (sourceLink.target !== link.target) continue;
    const page = pageForTarget(link.target);
    if (!page || !fs.existsSync(path.join(OUT_DIR, page))) continue;
    // A link to a translated page must be written as a relative link between
    // the translated files, not as an absolute langfuse.com/docs URL.
    if (/^https?:\/\//.test(link.href)) {
      problems.push(
        `link ${link.href} points at translated page ${page} but must be a relative link`,
      );
      continue;
    }
    // Each link must keep pointing at the same page and at the heading it
    // pointed at in the source. Translating a heading changes its slug, so
    // the fragment follows the translation; an anchor with no matching
    // heading in the source (a stale link, or an id that only the UI owns)
    // has nothing to follow and must stay verbatim.
    const sourceHeading = sourceLink.fragment
      ? sourceAnchorIndex(page, sourceLink.fragment)
      : null;
    if (sourceLink.fragment && sourceHeading === -1) {
      if (link.fragment !== sourceLink.fragment) {
        problems.push(
          `link ${link.href}: anchor #${sourceLink.fragment} matches no heading on ${page} and must stay unchanged, found #${link.fragment}`,
        );
      }
      continue;
    }
    const expected =
      sourceHeading === null ? null : translatedSlugAt(page, sourceHeading);
    if (link.fragment !== expected) {
      problems.push(
        `link ${link.href}: expected ${expected === null ? "no fragment" : `#${expected}`} for ${page}${sourceLink.fragment ? `#${sourceLink.fragment}` : ""}, found ${link.fragment === null ? "no fragment" : `#${link.fragment}`}`,
      );
    }
  }
  const imageDiff = firstDiff(a.images, b.images);
  if (imageDiff) problems.push(`image targets: ${imageDiff}`);
  const codeDiff = firstDiff(a.inlineCode, b.inlineCode);
  if (codeDiff) problems.push(`inline code: ${codeDiff}`);
  const jsxDiff = firstDiff(a.jsxTags, b.jsxTags);
  if (jsxDiff) problems.push(`JSX tags: ${jsxDiff}`);
  const tableDiff = firstDiff(
    a.tables.map((t) => t.join(",")),
    b.tables.map((t) => t.join(",")),
  );
  if (tableDiff) problems.push(`table shape: ${tableDiff}`);

  // Count H1s and middle dots only in prose: shell comments inside code
  // blocks start with `#`, and code may legitimately contain such characters.
  const proseLines = segments(splitFrontmatter(normalize(chinese)).body)
    .filter((part) => !part.fenced)
    .flatMap((part) => part.text.split("\n"));

  const h1 = proseLines.filter((line) => line.startsWith("# ")).length;
  if (h1 !== 1) problems.push(`H1 count is ${h1}, expected 1`);

  const fences = (chinese.match(/^```/gm) || []).length;
  if (fences % 2 !== 0) problems.push(`unbalanced code fences (${fences})`);

  const middleDotLines = proseLines.filter((line) => MIDDLE_DOT.test(line));
  if (middleDotLines.length) {
    problems.push(`contains middle dot on ${middleDotLines.length} line(s)`);
  }

  for (const line of untranslatedLines(chinese).slice(0, 5)) {
    problems.push(`untranslated prose: ${line}`);
  }
  if (!quiet) console.log(`${problems.length ? "FAIL" : "ok  "} ${rel}`);
  return problems;
}

function main() {
  const args = process.argv.slice(2);
  const targets = args.length
    ? args.map((a) =>
        path.relative(OUT_DIR, path.resolve(ROOT, a)).split(path.sep).join("/"),
      )
    : listMarkdown(OUT_DIR);

  const all = [];
  for (const rel of targets) all.push(...checkOne(rel));

  if (all.length) {
    console.error(`\n${all.length} problem(s):`);
    for (const problem of all) console.error(`- ${problem}`);
    process.exit(1);
  }
  console.log(
    `\nAll ${targets.length} translated file(s) match the English structure.`,
  );
}

if (require.main === module) {
  main();
}

module.exports = {
  fingerprint,
  normalize,
  splitFrontmatter,
  segments,
  sourceFor,
};
