/**
 * Shared link machinery for the content-zh/docs translation tree.
 *
 * content-zh/docs deliberately links between translated pages with relative file
 * links instead of absolute https://langfuse.com/docs/... URLs, so that the
 * translation can be read and navigated as a plain folder. This module owns
 * the one canonical mapping both directions use:
 *
 *   absolute document URL  <->  relative link between content-zh/docs files
 *   English heading anchor  ->  slug of the same heading in the translation
 *
 * Anchor resolution needs both layers of the site: public/md-src/docs holds
 * the English page as agents read it (auto-generated slugs), while
 * content/docs holds the MDX source with the explicit `[#anchor]` ids that
 * the site actually serves. An anchor exists if either layer defines it; the
 * explicit id wins when the two disagree.
 */

const fs = require("fs");
const path = require("path");
const { createRequire } = require("module");

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "public", "md-src", "docs");
const MDX_DIR = path.join(ROOT, "content", "docs");
const OUT_DIR = path.join(ROOT, "content-zh", "docs");

const DOCS_URL = "https://langfuse.com/docs";
const EXPLICIT_ID = /\s*\[#([a-z0-9-]+)\]\s*$/;

/**
 * Headings of a markdown/MDX file, in document order.
 * @returns {{text: string, id: string | null}[] | null}
 */
function readHeadings(file) {
  if (!fs.existsSync(file)) return null;
  const out = [];
  let fenced = false;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    if (line.trimStart().startsWith("```")) {
      fenced = !fenced;
      continue;
    }
    if (fenced) continue;
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (!heading) continue;
    let text = heading[2].trim();
    let id = null;
    const explicit = text.match(EXPLICIT_ID);
    if (explicit) {
      id = explicit[1];
      text = text.slice(0, explicit.index).trim();
    }
    out.push({ text, id });
  }
  return out;
}

/** GitHub/fumadocs heading slugs for a list of heading texts. */
function slugsFor(headingTexts) {
  const GithubSlugger = createRequire(
    require.resolve("fumadocs-core/package.json"),
  )("github-slugger").default;
  const slugger = new GithubSlugger();
  return headingTexts.map((text) =>
    slugger.slug(text.replace(EXPLICIT_ID, "").trim()),
  );
}

/** Markdown files under `dir`, relative to `base`, POSIX separators, sorted. */
function listMarkdownFiles(dir, base = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listMarkdownFiles(full, base));
    else if (entry.name.endsWith(".md") && !entry.name.startsWith("_"))
      out.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return out.sort();
}

const sourceAnchorCache = new Map();

/**
 * Heading index for an English anchor on the page `rel` (relative to the docs
 * root, e.g. `observability/data-model.md`), or -1 when the English page has
 * no such heading or id.
 */
function sourceAnchorIndex(rel, anchor) {
  if (!sourceAnchorCache.has(rel)) {
    const srcHeadings = readHeadings(path.join(SRC_DIR, rel)) || [];
    const bySlug = new Map();
    slugsFor(srcHeadings.map((h) => h.text)).forEach((slug, index) => {
      if (!bySlug.has(slug)) bySlug.set(slug, index);
    });
    let mdx = readHeadings(path.join(MDX_DIR, rel.replace(/\.md$/, ".mdx")));
    if (!mdx) mdx = readHeadings(path.join(MDX_DIR, rel));
    if (mdx) {
      // md-src is generated from the MDX source, so headings appear in the
      // same order; match them by text and attach the explicit ids.
      let index = 0;
      for (const heading of mdx) {
        while (
          index < srcHeadings.length &&
          srcHeadings[index].text !== heading.text
        )
          index += 1;
        if (index === srcHeadings.length) break;
        if (heading.id && !bySlug.has(heading.id))
          bySlug.set(heading.id, index);
      }
    }
    sourceAnchorCache.set(rel, bySlug);
  }
  const index = sourceAnchorCache.get(rel).get(anchor);
  return index === undefined ? -1 : index;
}

const translatedSlugCache = new Map();

/** Slug of the heading at `index` in the translation of `rel`. */
function translatedSlugAt(rel, index) {
  if (!translatedSlugCache.has(rel)) {
    const headings = readHeadings(path.join(OUT_DIR, rel));
    translatedSlugCache.set(
      rel,
      headings ? slugsFor(headings.map((h) => h.text)) : null,
    );
  }
  const slugs = translatedSlugCache.get(rel);
  return slugs ? slugs[index] || null : null;
}

/** Every heading slug of the translation of `rel`, or null if untranslated. */
function translatedSlugs(rel) {
  if (!translatedSlugCache.has(rel)) {
    const headings = readHeadings(path.join(OUT_DIR, rel));
    translatedSlugCache.set(
      rel,
      headings ? slugsFor(headings.map((h) => h.text)) : null,
    );
  }
  return translatedSlugCache.get(rel);
}

/**
 * Canonical form of a link in a content-zh/docs page, so absolute document URLs and
 * relative links between translated files compare equal.
 *
 * @param {string} url
 * @param {string} rel page the link appears on, relative to content-zh/docs
 * @returns {{target: string, fragment: string | null}}
 */
function canonicalLink(url, rel) {
  const hash = url.indexOf("#");
  const fragment = hash === -1 ? null : url.slice(hash + 1);
  let rest = hash === -1 ? url : url.slice(0, hash);

  if (
    rest.startsWith(DOCS_URL) &&
    /^https:\/\/langfuse\.com\/docs(\/|#|$)/.test(url)
  ) {
    rest = rest.slice(DOCS_URL.length).replace(/^\/+/, "");
  } else if (/^[a-z][a-z0-9+.-]*:/i.test(rest) || rest.startsWith("/")) {
    // External or site-absolute link: keep verbatim, fragment included.
    return { target: url, fragment: null };
  } else if (rest === "") {
    rest = rel;
  } else {
    rest = path.posix.normalize(path.posix.join(path.posix.dirname(rel), rest));
  }

  rest = rest.replace(/\.md$/, "").replace(/\/+$/, "");
  return { target: `docs:/${rest}`, fragment };
}

/** docs-relative page path (`observability/overview.md`) for a canonical target. */
function pageForTarget(target) {
  if (!target.startsWith("docs:/")) return null;
  return `${target.slice("docs:/".length)}.md`;
}

/** Index of `anchor` among the translation's heading slugs, or -1. */
function translatedAnchorIndex(rel, anchor) {
  const slugs = translatedSlugs(rel);
  if (!slugs) return -1;
  return slugs.indexOf(anchor);
}

module.exports = {
  DOCS_URL,
  OUT_DIR,
  SRC_DIR,
  MDX_DIR,
  canonicalLink,
  listMarkdownFiles,
  pageForTarget,
  readHeadings,
  slugsFor,
  sourceAnchorIndex,
  translatedAnchorIndex,
  translatedSlugAt,
  translatedSlugs,
};
