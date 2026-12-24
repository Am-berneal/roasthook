import { fetchLatestPublicEventAt } from './github.js';

/**
 * Decides whether a cached roast row is still good, using the public
 * Events API instead of a blind TTL. This is the thing that replaces
 * github-roast's "cache forever" behavior (#24/#36/#53, all wontfixed).
 *
 * @param {object} cached - row from D1: { etag, latest_event_at, created_at }
 * @returns {Promise<{ stale: boolean, etag: string|null, latestEventAt: string|null }>}
 */
export async function isStale(username, cached, env) {
	if (!cached) return { stale: true, etag: null, latestEventAt: null };

	const check = await fetchLatestPublicEventAt(username, env, cached.etag);

	if (check.notFound) {
		// Account deleted/renamed. Treat as stale so the caller can decide
		// what to show (not the same thing as "opted out" - see opt-out route).
		return { stale: true, etag: null, latestEventAt: null, accountGone: true };
	}

	if (check.unchanged) {
		return { stale: false, etag: check.etag, latestEventAt: cached.latest_event_at };
	}

	// Something in the event stream moved. Only call it stale if the
	// newest public event happened *after* we last generated the roast -
	// otherwise we'd re-roast on every poll even when nothing new occurred
	// (e.g. the user starred someone else's repo before our last roast).
	const newer =
		!cached.latest_event_at || new Date(check.latestAt) > new Date(cached.latest_event_at);

	return {
		stale: newer,
		etag: check.etag,
		latestEventAt: check.latestAt ?? cached.latest_event_at
	};
}
