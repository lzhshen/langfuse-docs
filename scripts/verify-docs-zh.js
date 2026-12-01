#!/usr/bin/env node
/*
  Structural verification for content-zh/{docs,academy}/** against the English
  snapshot in public/md-src/**.

  A translation may rewrite prose, but it must not change the page's skeleton:
  heading levels, fenced code blocks and their info strings, fenced code
  contents, link targets, image targets, inline code spans, tables, and JSX tag
  order. This script compares both files on those axes and fails loudly.

  Links to other pages are compared by the page they point at, not by spelling:
  the translation uses relative links between translated files (and may cross
  between the docs and academy trees), and an anchor must follow the heading it
  pointed at (see scripts/lib/docs-zh-links.js).

  Usage:
    node scripts/verify-docs-zh.js                 # check every translated file
    node scripts/verify-docs-zh.js content-zh/academy/a.md …  # check specific files

  Exit code 1 on any problem.
*/

const fs = require("fs");
const path = require("path");
const {
  ROOT,
  TREES,
  TREE_IDS,
  canonicalImage,
  canonicalLink,
  listMarkdownFiles,
  outputFile,
  pageForTarget,
  sourceAnchorIndex,
  sourceFile,
  translatedSlugAt,
} = require("./lib/docs-zh-links.js");

// content-zh/docs mirrors the /docs URL space and content-zh/academy mirrors
// /academy: content-zh/academy/tracing.md is the translation of
// public/md-src/academy/tracing.md, and content-zh/academy/index.md is the
// translation of the /academy landing page, public/md-src/academy.md.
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

// Artifacts of the md-src conversion: a `<div className="…">` whose class
// string is split across lines leaves the tail of the attribute behind.
const ARTIFACT_LINE = /^[a-z0-9[\]&>.:\- ]*"\>$|^\s*h2\]:mt-6 \[&>h2\]:mb-4">$/;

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
function fingerprint(raw, rel, treeId) {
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
      if (heading) {
        headings.push(heading[1].length);
        continue;
      }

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
      // Inline code is per line: a backtick span never wraps, and pairing
      // across lines would join two unrelated spans.
      const withoutLinks = line
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/<[^>]*>/g, " ");
      for (const m of withoutLinks.matchAll(/`([^`]+)`/g))
        inlineCode.push(m[1].trim());
    }
    if (tableCols) tables.push(tableCols);

    // Links and inline code are collected from the whole prose block, not per
    // line: a source link label may wrap across lines while the translation
    // keeps it on one, which would otherwise shift every later index.
    const block = lines.join("\n");
    for (const m of block.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g))
      // An image is compared by the file it shows, not by spelling: the
      // translation points at the local file under public/ so a Markdown
      // preview renders it without a site.
      images.push({ href: m[1], ...canonicalImage(m[1], rel, treeId) });
    for (const m of block.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)/g)) {
      // In-page anchors and links between translated pages are compared by
      // the page they point at plus the heading they target, not verbatim:
      // translating a heading changes its slug, and a link to another
      // translated page becomes a relative path.
      links.push({ href: m[1], ...canonicalLink(m[1], rel, treeId) });
    }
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
      // A bibliography entry is a list item that holds nothing but the
      // publication title and its link. Titles of external works stay in
      // English, so such a line is not untranslated prose.
      const citationOnly = line
        .replace(/^\s*(?:\d+\.|[-*])\s+/, "")
        .replace(/!?\[[^\]]*\]\([^)]*\)/g, "")
        .replace(/<[^>]*>/g, "")
        .replace(/[`*_~()[\]{}.,;:!?「」、。，]/g, "")
        .trim();
      if (!citationOnly) continue;
      offenders.push(stripped.slice(0, 110));
    }
  }
  return offenders;
}

// CI (scripts/check-middle-dot.js) bans literal escape spellings of the middle
// dot, so the character class is built from code points instead.
const MIDDLE_DOT = new RegExp(`[${String.fromCharCode(0xb7, 0x2219, 0x22c5)}]`);

function checkOne(treeId, rel, { quiet = false } = {}) {
  const englishPath = sourceFile(treeId, rel);
  const chinesePath = outputFile(treeId, rel);
  const label = `${treeId}/${rel}`;
  const problems = [];

  if (!fs.existsSync(chinesePath)) {
    return [
      `${label}: missing translation (expected ${path.relative(ROOT, chinesePath)})`,
    ];
  }
  if (!fs.existsSync(englishPath)) {
    return [
      `${label}: no English source at ${path.relative(ROOT, englishPath)}`,
    ];
  }

  const english = fs.readFileSync(englishPath, "utf8");
  const chinese = fs.readFileSync(chinesePath, "utf8");
  const a = fingerprint(english, rel, treeId);
  const b = fingerprint(chinese, rel, treeId);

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
      problems.push(`link ${link.href} resolves outside content-zh`);
      continue;
    }
    if (!fs.existsSync(outputFile(page.tree, page.rel))) {
      problems.push(
        `link ${link.href} points at missing page ${page.tree}/${page.rel}`,
      );
    }
  }
  for (let i = 0; i < Math.min(a.links.length, b.links.length); i += 1) {
    const sourceLink = a.links[i];
    const link = b.links[i];
    if (sourceLink.target !== link.target) continue;
    const page = pageForTarget(link.target);
    if (!page || !fs.existsSync(outputFile(page.tree, page.rel))) continue;
    // A link to a translated page must be written as a relative link between
    // the translated files, not as an absolute langfuse.com URL.
    if (/^https?:\/\//.test(link.href)) {
      problems.push(
        `link ${link.href} points at translated page ${page.tree}/${page.rel} but must be a relative link`,
      );
      continue;
    }
    // Each link must keep pointing at the same page and at the heading it
    // pointed at in the source. Translating a heading changes its slug, so
    // the fragment follows the translation; an anchor with no matching
    // heading in the source (a stale link, or an id that only the UI owns)
    // has nothing to follow and must stay verbatim.
    const sourceHeading = sourceLink.fragment
      ? sourceAnchorIndex(page.tree, page.rel, sourceLink.fragment)
      : null;
    if (sourceLink.fragment && sourceHeading === -1) {
      if (link.fragment !== sourceLink.fragment) {
        problems.push(
          `link ${link.href}: anchor #${sourceLink.fragment} matches no heading on ${page.rel} and must stay unchanged, found #${link.fragment}`,
        );
      }
      continue;
    }
    const expected =
      sourceHeading === null
        ? null
        : translatedSlugAt(page.tree, page.rel, sourceHeading);
    if (link.fragment !== expected) {
      problems.push(
        `link ${link.href}: expected ${expected === null ? "no fragment" : `#${expected}`} for ${link.target}${sourceLink.fragment ? `#${sourceLink.fragment}` : ""}, found ${link.fragment === null ? "no fragment" : `#${link.fragment}`}`,
      );
    }
  }
  const imageDiff = firstDiff(
    a.images.map((i) => i.target),
    b.images.map((i) => i.target),
  );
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
  if (!quiet) console.log(`${problems.length ? "FAIL" : "ok  "} ${label}`);
  return problems;
}

/** Tree a CLI path belongs to, plus its page path. */
function targetForPath(arg) {
  const abs = path.resolve(ROOT, arg);
  const asRels = (dir, base) =>
    listMarkdownFiles(dir).map((rel) => ({ treeId: base, rel }));
  for (const id of TREE_IDS) {
    const dir = TREES[id].outDir;
    if (abs === dir) return asRels(dir, id);
    if (abs.startsWith(dir + path.sep)) {
      const rel = path.relative(dir, abs).split(path.sep).join("/");
      if (fs.existsSync(abs) && fs.statSync(abs).isDirectory())
        return asRels(abs, id);
      return { treeId: id, rel };
    }
  }
  return null;
}

function main() {
  const args = process.argv.slice(2);
  const targets = args.length
    ? args.flatMap((arg) => {
        const target = targetForPath(arg);
        if (!target) {
          console.error(
            `${arg}: not inside content-zh/${TREE_IDS.join(" or content-zh/")}`,
          );
          process.exit(1);
        }
        return Array.isArray(target) ? target : [target];
      })
    : TREE_IDS.flatMap((id) =>
        fs.existsSync(TREES[id].outDir)
          ? listMarkdownFiles(TREES[id].outDir).map((rel) => ({
              treeId: id,
              rel,
            }))
          : [],
      );

  const all = [];
  for (const { treeId, rel } of targets) all.push(...checkOne(treeId, rel));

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
};
