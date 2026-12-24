import { fetchProfile, fetchRepos } from '../_lib/github.js';
import { isStale } from '../_lib/freshness.js';
import { generateRoast } from '../_lib/roast.js';

function json(data, init) {
	return new Response(JSON.stringify(data), {
		headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
		status: init?.status || 200
	});
}

export async function onRequestPost({ request, env }) {
	const body = await request.json().catch(() => ({}));
	const { username } = body;
	if (!username || typeof username !== 'string') {
		return json({ message: 'username is required' }, { status: 400 });
	}
	const clean = username.trim().replace(/^@/, '');

	const db = env.DB;
	const existing = await db.prepare('SELECT * FROM roasts WHERE username = ?').bind(clean).first();

	if (existing?.opted_out) {
		return json({ message: 'This profile has opted out of being roasted.' }, { status: 403 });
	}

	const freshness = await isStale(clean, existing, env);

	if (!freshness.stale && existing) {
		return json({ username: clean, roast: existing.response, cached: true, fresh: true });
	}

	const profile = await fetchProfile(clean, env);
	if (!profile) {
		return json({ message: 'No such GitHub user.' }, { status: 404 });
	}
	const repos = await fetchRepos(clean, env);
	const roastText = await generateRoast({ profile, repos }, env);

	await db
		.prepare(
			`INSERT INTO roasts (username, response, etag, latest_event_at, updated_at)
			 VALUES (?, ?, ?, ?, datetime('now'))
			 ON CONFLICT(username) DO UPDATE SET
			   response = excluded.response,
			   etag = excluded.etag,
			   latest_event_at = excluded.latest_event_at,
			   updated_at = datetime('now')`
		)
		.bind(clean, roastText, freshness.etag, freshness.latestEventAt)
		.run();

	await db
		.prepare(`INSERT INTO roast_history (username, response, latest_event_at) VALUES (?, ?, ?)`)
		.bind(clean, roastText, freshness.latestEventAt)
		.run();

	return json({ username: clean, roast: roastText, cached: false, fresh: true });
}
