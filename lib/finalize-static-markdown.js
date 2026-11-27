/**
 * Final post-processing for the static Markdown copies in public/md-src (see
 * scripts/copy_md_sources.js). The output is rendered off-site: editor
 * previews, chat UIs, and copies pasted into other tools. Root-relative URLs
 * and MDX-only heading anchor syntax (`## Scores [#scores]`) are meaningless
 * there, so they are rewritten to forms every Markdown renderer understands.
 */

const { createRequire } = require("module");
const {
  splitMarkdownByTripleBacktickFences,
} = require("./stripMdxForPlainMarkdown.js");

// github-slugger is a transitive dependency of fumadocs-core, which generates
// the heading anchors on the site; GitHub/VS Code Markdown previews use the
// same algorithm. Resolve it through fumadocs-core so we don't hardcode a
// pnpm store path.
const GithubSlugger = createRequire(
  require.resolve("fumadocs-core/package.json"),
)("github-slugger").default;

const SITE_URL = "https://langfuse.com";

const MEDIA_EXTENSIONS = "(?:png|jpe?g|gif|webp|svg|avif|mp4|webm)";

/** Apply `fn` to every part of `markdown` outside fenced code blocks. */
function mapOutsideFences(markdown, fn) {
  return splitMarkdownByTripleBacktickFences(markdown)
    .map((part) => (part.fenced ? part.text : fn(part.text)))
    .join("");
}

/**
 * Rewrite root-relative image URLs (`/images/...`) to absolute langfuse.com
 * URLs. Root-relative URLs only resolve when the Markdown is rendered with
 * langfuse.com as the base; every other consumer shows a broken image. Also
 * fixes the link target of linked images
 * (`[![alt](img)](/images/full-size.png)`) when it points at a media file.
 */
function absolutizeRootRelativeImageUrls(markdown) {
  return mapOutsideFences(markdown, (text) =>
    text
      // Linked images: [![alt](img)](/images/full-size.png). Must run
      // before the plain-image pass, while the inner image URL is still
      // root-relative.
      .replace(
        new RegExp(
          `\\[(!\\[[^\\]]*\\]\\([^)\\s]+\\))\\]\\((\\/(?!\\/)[^)\\s]+?${MEDIA_EXTENSIONS})\\)`,
          "g",
        ),
        (_, inner, src) => `[${inner}](${SITE_URL}${src})`,
      )
      .replace(
        /!\[([^\]]*)\]\((\/(?!\/)[^)\s]+)\)/g,
        (_, alt, src) => `![${alt}](${SITE_URL}${src})`,
      ),
  );
}

/**
 * Same absolutization for links: `[text](/docs/...)` and leftover raw HTML
 * `href="/..."` only resolve on langfuse.com. Runs after the image pass so
 * `![alt](/images/...)` no longer looks like a link.
 */
function absolutizeRootRelativeLinks(markdown) {
  return mapOutsideFences(markdown, (text) =>
    text
      .replace(/\]\((\/(?!\/)[^)\s]+)\)/g, (_, href) => `](${SITE_URL}${href})`)
      .replace(
        /href="(\/(?!\/)[^"]*)"/g,
        (_, href) => `href="${SITE_URL}${href}"`,
      ),
  );
}

/**
 * Drop the site's custom heading anchor syntax (`## Scores [#scores]`). It is
 * MDX-only: plain-Markdown renderers show the raw `[#scores]` as a broken
 * link in the outline and the heading. Markdown renderers auto-generate
 * anchors from the heading text, so in-page links to custom anchors are
 * rewritten to those slugs (`#backfill-evaluator-scores` on
 * `## Run an evaluator on historical observations` becomes
 * `#run-an-evaluator-on-historical-observations`).
 */
function stripHeadingAnchorSyntax(markdown) {
  const anchorToSlug = new Map();
  const slugger = new GithubSlugger();
  const withoutAnchors = mapOutsideFences(markdown, (text) =>
    text
      .split("\n")
      .map((line) => {
        const heading = line.match(/^(#{1,6})\s+(.*)$/);
        if (!heading) return line;
        const anchor = heading[2].match(/^(.*?)\s*\[#([a-z0-9-]+)\]\s*$/);
        const headingText = anchor ? anchor[1] : heading[2];
        // Slug every heading (anchor or not) so duplicate-heading suffixes
        // stay in sync with the renderer.
        const slug = slugger.slug(headingText);
        if (anchor && anchor[2] !== slug) {
          anchorToSlug.set(anchor[2], slug);
        }
        return anchor ? `${heading[1]} ${headingText}` : line;
      })
      .join("\n"),
  );
  if (anchorToSlug.size === 0) return withoutAnchors;
  return mapOutsideFences(withoutAnchors, (text) =>
    text.replace(/\]\(#([a-z0-9-]+)\)/g, (whole, anchor) =>
      anchorToSlug.has(anchor) ? `](#${anchorToSlug.get(anchor)})` : whole,
    ),
  );
}

/** Post-processing shared by generated pages and md-override copies. */
function finalizeStaticMarkdown(markdown) {
  // Normalize to LF: md-override sources may be checked out with CRLF, and
  // the heading-anchor regex anchors at line ends.
  const normalized = markdown.replace(/\r\n/g, "\n");
  return stripHeadingAnchorSyntax(
    absolutizeRootRelativeLinks(absolutizeRootRelativeImageUrls(normalized)),
  );
}

module.exports = {
  finalizeStaticMarkdown,
  SITE_URL,
};
