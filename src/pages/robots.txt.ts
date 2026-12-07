import type { APIRoute } from "astro";

const getRobotsTxt = (
  sitemapUrl: URL,
) => `# Search indexing and user-initiated fetching are permitted.
# Crawling for AI/ML training, dataset creation, or bulk content
# aggregation is not permitted.

# ALLOW:
#   - Search engine indexing
#   - AI search indexing
#   - User-initiated on-demand fetching by AI assistants
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no, use=reference
Allow: /

# DISALLOW:
#   - AI/ML training / dataset / bulk content aggregation
User-agent: Amazonbot
User-agent: Applebot-Extended
User-agent: Bytespider
User-agent: CCBot
User-agent: ClaudeBot
User-agent: Diffbot
User-agent: Google-CloudVertexBot
User-agent: Google-Extended
User-agent: GPTBot
User-agent: Meta-ExternalAgent
User-agent: Novellum
User-agent: PetalBot
User-agent: Reflectionbot
Disallow: /

Sitemap: ${sitemapUrl.href}
`;

export const GET: APIRoute = ({ site }) => {
  const sitemapUrl = new URL("sitemap-index.xml", site);

  return new Response(getRobotsTxt(sitemapUrl), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
