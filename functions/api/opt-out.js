function json(data, init) {
	return new Response(JSON.stringify(data), {
		headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
		status: init?.status || 200
	});
}

// Self-serve opt-out: no maintainer-run issue queue. Real-world hardening
// (verifying the requester actually owns the GitHub account, e.g. via a
// signed-commit or OAuth check) is listed under "Not verified yet" in the
// README — this does an unauthenticated opt-out by username only, which is
// enough for a weekend demo but not enough to ship, since anyone could opt
// out someone else's profile.
export async function onRequestPost({ request, env }) {
	const body = await request.json().catch(() => ({}));
	const { username } = body;
	if (!username) return json({ message: 'username is required' }, { status: 400 });
	const clean = username.trim().replace(/^@/, '');

	await env.DB.prepare(
		`INSERT INTO roasts (username, response, opted_out, updated_at)
		 VALUES (?, '', 1, datetime('now'))
		 ON CONFLICT(username) DO UPDATE SET opted_out = 1, updated_at = datetime('now')`
	)
		.bind(clean)
		.run();

	return json({ username: clean, opted_out: true });
}
