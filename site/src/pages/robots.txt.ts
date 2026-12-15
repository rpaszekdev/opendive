import type { APIRoute } from 'astro';
import { SITE_URL } from '../config';
import { buildRobotsTxt } from '../lib/robots';

export const GET: APIRoute = () =>
  new Response(buildRobotsTxt(SITE_URL), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
