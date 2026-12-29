import type { APIRoute } from 'astro';
import { u } from '../lib/url';

export const GET: APIRoute = ({ site }) =>
  new Response(
    `User-agent: *\nDisallow: ${u('admin/')}\n\nSitemap: ${new URL(u('sitemap-index.xml'), site).href}\n`,
  );
