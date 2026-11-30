import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import doShardedTagCache from "@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache";

/**
 * OpenNext configuration for Cloudflare Workers.
 *
 * - Incremental cache (R2): stores prerendered pages and cached data
 *   (tutorials, articles, YouTube feed) so they survive across requests and isolates.
 * - Regional cache: keeps hot entries in the Workers Cache API close to visitors.
 * - Queue (Durable Object): runs time-based background revalidation
 *   (YouTube every 30 min, content every hour).
 * - Tag cache (sharded Durable Object): makes revalidateTag("content") from the
 *   admin dashboard take effect globally.
 */
export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(r2IncrementalCache, { mode: "long-lived" }),
  queue: doQueue,
  tagCache: doShardedTagCache({ baseShardSize: 12 }),
  enableCacheInterception: true,
});
