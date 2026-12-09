import type { APIRoute } from "astro";

const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  "",
  "Sitemap: https://strix.website/sitemap-index.xml",
  "",
].join("\n");

export const GET: APIRoute = () =>
  new Response(robotsTxt, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
