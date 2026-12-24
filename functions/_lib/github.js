// GitHub REST helpers. Unauthenticated by default (60 req/hr/IP); pass a
// token in platform.env.GITHUB_API_KEY to raise that to 5000/hr.

const API = 'https://api.github.com';

function headers(env) {
	const h = { Accept: 'application/vnd.github+json', 'User-Agent': 'roasthook' };
	// Classic personal access tokens use the "token" scheme, not "Bearer"
	// (Bearer is for GitHub Apps/OAuth app tokens and fine-grained PATs via
	// their own flow — a classic PAT sent as "Bearer" gets a 401 from GitHub).
	if (env?.GITHUB_API_KEY) h.Authorization = `token ${env.GITHUB_API_KEY}`;
	return h;
}

export async function fetchProfile(username, env) {
	const res = await fetch(`${API}/users/${encodeURIComponent(username)}`, { headers: headers(env) });
	if (res.status === 404) return null;
	if (!res.ok) throw new Error(`GitHub profile lookup failed: ${res.status}`);
	return res.json();
}

export async function fetchRepos(username, env) {
	const res = await fetch(
		`${API}/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=10`,
		{ headers: headers(env) }
	);
	if (!res.ok) return [];
	return res.json();
}

// The public Events API is the freshness primitive: it's ETag-cacheable,
// so repeat checks for an unchanged profile cost nothing against the rate
// limit, and it tells us (via the first event's created_at) the last time
// this user did anything public. GitHub's own docs: events can lag 30s-6h,
// so this is "activity-aware", not real-time.
export async function fetchLatestPublicEventAt(username, env, etag) {
	const h = headers(env);
	if (etag) h['If-None-Match'] = etag;
	const res = await fetch(`${API}/users/${encodeURIComponent(username)}/events/public?per_page=1`, {
		headers: h
	});
	if (res.status === 304) {
		// Nothing changed since the ETag we stored — definitely still fresh.
		return { unchanged: true, etag, latestAt: null };
	}
	if (res.status === 404) return { unchanged: false, etag: null, latestAt: null, notFound: true };
	if (!res.ok) throw new Error(`GitHub events lookup failed: ${res.status}`);
	const events = await res.json();
	return {
		unchanged: false,
		etag: res.headers.get('etag'),
		latestAt: events[0]?.created_at ?? null,
		pollIntervalSec: Number(res.headers.get('x-poll-interval')) || 60
	};
}
