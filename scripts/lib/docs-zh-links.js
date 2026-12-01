/**
 * Shared link machinery for the content-zh translation trees.
 *
 * content-zh/docs and content-zh/academy deliberately link between translated
 * pages with relative file links instead of absolute https://langfuse.com/...
 * URLs, so that a translation can be read and navigated as a plain folder.
 * This module owns the one canonical mapping both directions use:
 *
 *   absolute page URL  <->  relative link between content-zh files
 *   English heading anchor  ->  slug of the same heading in the translation
 *
 * Anchor resolution needs both layers of the site: public/md-src holds the
 * English page as agents read it (auto-generated slugs), while content/ holds
 * the MDX source with the explicit `[#anchor]` ids that the site actually
 * serves. An anchor exists if either layer defines it; the explicit id wins
 * when the two disagree.
 */

const fs = require("fs");
const path = require("path");
const { createRequire } = require("module");

const ROOT = process.cwd();

/**
 * A translated tree: the English snapshot it mirrors, the MDX source that
 * supplies explicit heading ids, the folder it is written to, and the URL
 * prefix its pages live under.
 */
const TREES = {
  docs: {
    id: "docs",
    url: "https://langfuse.com/docs",
    srcDir: path.join(ROOT, "public", "md-src", "docs"),
    landing: path.join(ROOT, "public", "md-src", "docs.md"),
    mdxDir: path.join(ROOT, "content", "docs"),
    outDir: path.join(ROOT, "content-zh", "docs"),
  },
  academy: {
    id: "academy",
    url: "https://langfuse.com/academy",
    srcDir: path.join(ROOT, "public", "md-src", "academy"),
    landing: path.join(ROOT, "public", "md-src", "academy.md"),
    mdxDir: path.join(ROOT, "content", "academy"),
    outDir: path.join(ROOT, "content-zh", "academy"),
  },
};

const TREE_IDS = Object.keys(TREES);
const EXPLICIT_ID = /\s*\[#([a-z0-9-]+)\]\s*$/;

/** Tree by id, throwing on an unknown name. */
function tree(id = "docs") {
  const found = TREES[id];
  if (!found) throw new Error(`unknown translation tree: ${id}`);
  return found;
}

/** English snapshot path for a page, relative to the tree root. */
function sourceFile(id, rel) {
  const t = tree(id);
  return rel === "index.md" ? t.landing : path.join(t.srcDir, rel);
}

/** Translated file path for a page, relative to the tree root. */
function outputFile(id, rel) {
  return path.join(tree(id).outDir, rel);
}

/** MDX source that supplies explicit heading ids, or null when absent. */
function mdxFile(id, rel) {
  const t = tree(id);
  const candidates = [
    rel.replace(/\.md$/, ".mdx"),
    rel.replace(/\.md$/, path.posix.sep + path.posix.sep).replace(/\/+$/, ""),
  ];
  candidates[1] = path.join(rel.replace(/\.md$/, ""), "index.mdx");
  for (const candidate of candidates) {
    const full = path.join(t.mdxDir, candidate);
    if (fs.existsSync(full)) return full;
  }
  return null;
}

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
  if (!fs.existsSync(dir)) return [];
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
 * Heading index for an English anchor on the page `rel` (relative to the tree
 * root, e.g. `observability/data-model.md`), or -1 when the English page has
 * no such heading or id.
 */
function sourceAnchorIndex(id, rel, anchor) {
  const key = `${id}:${rel}`;
  if (!sourceAnchorCache.has(key)) {
    const srcHeadings = readHeadings(sourceFile(id, rel)) || [];
    const bySlug = new Map();
    slugsFor(srcHeadings.map((h) => h.text)).forEach((slug, index) => {
      if (!bySlug.has(slug)) bySlug.set(slug, index);
    });
    const mdx = readHeadings(mdxFile(id, rel));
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
    sourceAnchorCache.set(key, bySlug);
  }
  const index = sourceAnchorCache.get(key).get(anchor);
  return index === undefined ? -1 : index;
}

const translatedSlugCache = new Map();

/** Every heading slug of the translation of `rel`, or null if untranslated. */
function translatedSlugs(id, rel) {
  const key = `${id}:${rel}`;
  if (!translatedSlugCache.has(key)) {
    const headings = readHeadings(outputFile(id, rel));
    translatedSlugCache.set(
      key,
      headings ? slugsFor(headings.map((h) => h.text)) : null,
    );
  }
  return translatedSlugCache.get(key);
}

/** Slug of the heading at `index` in the translation of `rel`. */
function translatedSlugAt(id, rel, index) {
  const slugs = translatedSlugs(id, rel);
  return slugs ? slugs[index] || null : null;
}

/** Index of `anchor` among the translation's heading slugs, or -1. */
function translatedAnchorIndex(id, rel, anchor) {
  const slugs = translatedSlugs(id, rel);
  if (!slugs) return -1;
  return slugs.indexOf(anchor);
}

/**
 * Canonical form of a link in a translated page, so absolute page URLs,
 * links between translated files, and in-page anchors compare equal.
 *
 * @param {string} url
 * @param {string} rel page the link appears on, relative to its tree root
 * @param {string} id tree the page belongs to
 * @returns {{target: string, fragment: string | null}}
 */
function canonicalLink(url, rel, id = "docs") {
  const hash = url.indexOf("#");
  const fragment = hash === -1 ? null : url.slice(hash + 1);
  let rest = hash === -1 ? url : url.slice(0, hash);

  if (rest === "") {
    // In-page anchor: the link points at this very page.
    return { target: `${id}:/${rel.replace(/\.md$/, "")}`, fragment };
  }

  for (const candidate of TREE_IDS) {
    const prefix = tree(candidate).url;
    if (rest === prefix || rest.startsWith(`${prefix}/`)) {
      rest = rest.slice(prefix.length).replace(/^\/+/, "");
      rest = rest.replace(/\.md$/, "").replace(/\/+$/, "");
      return { target: `${candidate}:/${rest || "index"}`, fragment };
    }
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(rest) || rest.startsWith("/")) {
    // External or site-absolute link: keep verbatim, fragment included.
    return { target: url, fragment: null };
  }

  // Resolve relative to the page's own path inside the content-zh folder, so a
  // link may cross between the docs and academy trees.
  const from = `${id}/${rel}`;
  const resolved = path.posix.normalize(
    path.posix.join(path.posix.dirname(from), rest || "."),
  );
  if (resolved.startsWith("..")) return { target: url, fragment: null };
  const [targetTree, ...segments] = resolved.split("/");
  if (!TREE_IDS.includes(targetTree) || !segments.length)
    return { target: url, fragment: null };
  const targetPath = segments
    .join("/")
    .replace(/\.md$/, "")
    .replace(/\/+$/, "");
  if (!targetPath) return { target: url, fragment: null };
  return { target: `${targetTree}:/${targetPath}`, fragment };
}

/**
 * Tree id and page path for a canonical target.
 * @returns {{tree: string, rel: string} | null}
 */
function pageForTarget(target) {
  const match = /^([a-z]+):\/(.*)$/.exec(target);
  if (!match || !TREE_IDS.includes(match[1])) return null;
  return { tree: match[1], rel: `${match[2]}.md` };
}

const ASSET_DIR = path.join(ROOT, "public");

/**
 * File in `public/` that a site image URL points at, or null.
 *
 * content-zh is a plain folder rather than a site route, so its images are
 * written relative to the file (`../../public/images/...`) and a Markdown
 * preview resolves them without a running site. Absolute
 * `https://langfuse.com/images/...` URLs and root-relative `/images/...` URLs
 * therefore have to compare equal to those local paths.
 */
function imageFileFor(url) {
  const site = "https://langfuse.com";
  let rest = null;
  if (url.startsWith(`${site}/`)) rest = url.slice(site.length);
  else if (url.startsWith("/") && !url.startsWith("//")) rest = url;
  if (!rest) return null;
  const file = path.join(ASSET_DIR, rest.replace(/^\/+/, ""));
  return fs.existsSync(file) ? file : null;
}

/** Canonical form of an image target, so all three spellings compare equal. */
function canonicalImage(url, rel, id = "docs") {
  const file = imageFileFor(url);
  if (file)
    return `asset:${path.relative(ASSET_DIR, file).split(path.sep).join("/")}`;
  return canonicalLink(url, rel, id).target;
}

/**
 * Relative link from a translated page to a file under `public/`.
 *
 * The page lives at `content-zh/<tree>/<rel>`, so the path walks back to
 * `content-zh/` and then out to `public/`.
 */
function relativeToAsset(id, rel, url) {
  const file = imageFileFor(url);
  if (!file) return null;
  const dir = path.posix.dirname(`${id}/${rel}`);
  const depth = dir === "." ? 0 : dir.split("/").length;
  const asset = path.relative(ASSET_DIR, file).split(path.sep).join("/");
  return `${"../".repeat(depth + 1)}public/${asset}`;
}

module.exports = {
  canonicalImage,
  imageFileFor,
  relativeToAsset,
  ROOT,
  TREES,
  TREE_IDS,
  canonicalLink,
  listMarkdownFiles,
  mdxFile,
  outputFile,
  pageForTarget,
  readHeadings,
  slugsFor,
  sourceAnchorIndex,
  sourceFile,
  translatedAnchorIndex,
  translatedSlugAt,
  translatedSlugs,
  tree,
};
