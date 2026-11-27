"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { finalizeStaticMarkdown } = require("./finalize-static-markdown");

test("root-relative image URLs become absolute langfuse.com URLs", () => {
  const out = finalizeStaticMarkdown("![Diagram](/images/docs/flow.png)\n");
  assert.equal(out, "![Diagram](https://langfuse.com/images/docs/flow.png)\n");
});

test("linked images rewrite both the image and the media link target", () => {
  const out = finalizeStaticMarkdown(
    "[![Diagram](/images/a.png)](/images/a.png)\n",
  );
  assert.equal(
    out,
    "[![Diagram](https://langfuse.com/images/a.png)](https://langfuse.com/images/a.png)\n",
  );
});

test("root-relative links become absolute; absolute and anchor links stay", () => {
  const out = finalizeStaticMarkdown(
    "[Docs](/docs/evaluation/overview#scores) and [Site](https://example.com) and [Local](#scores)\n",
  );
  assert.equal(
    out,
    "[Docs](https://langfuse.com/docs/evaluation/overview#scores) and [Site](https://example.com) and [Local](#scores)\n",
  );
});

test("fenced code blocks are left untouched", () => {
  const input =
    "Before ![a](/images/a.png)\n\n```markdown\n![a](/images/a.png)\n[x](/docs/x)\n## Heading [#h]\n```\n";
  assert.equal(
    finalizeStaticMarkdown(input),
    "Before ![a](https://langfuse.com/images/a.png)\n\n```markdown\n![a](/images/a.png)\n[x](/docs/x)\n## Heading [#h]\n```\n",
  );
});

test("heading anchor syntax is stripped and matching in-page links keep working", () => {
  const input = "## Scores [#scores]\n\nSee [scores](#scores).\n";
  assert.equal(
    finalizeStaticMarkdown(input),
    "## Scores\n\nSee [scores](#scores).\n",
  );
});

test("in-page links to custom anchors are rewritten to the heading slug", () => {
  const input =
    "### Run an evaluator on historical observations [#backfill-evaluator-scores]\n\nUse [backfill](#backfill-evaluator-scores) here.\n";
  assert.equal(
    finalizeStaticMarkdown(input),
    "### Run an evaluator on historical observations\n\nUse [backfill](#run-an-evaluator-on-historical-observations) here.\n",
  );
});

test("CRLF input is normalized so heading anchors are stripped", () => {
  const input = "## FAQ [#faq]\r\n\r\nText.\r\n";
  assert.equal(finalizeStaticMarkdown(input), "## FAQ\n\nText.\n");
});
