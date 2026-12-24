function json(data, init) {
	return new Response(JSON.stringify(data), {
		headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
		status: init?.status || 200
	});
}

// Powers the permalink page (/r/:username). Deliberately returns the exact
// same 404 shape whether the username was never roasted or opted out, so
// opting out never shows up as a distinguishable public signal.
export async function onRequestGet({ params, env }) {
	const username = decodeURIComponent(params.username).replace(/^@/, '');

	const row = await env.DB.prepare(
		'SELECT username, response, opted_out, updated_at FROM roasts WHERE username = ?'
	)
		.bind(username)
		.first();

	if (!row || row.opted_out) {
		return json({ message: 'not_found' }, { status: 404 });
	}

	const history = await env.DB.prepare(
		'SELECT response, latest_event_at, created_at FROM roast_history WHERE username = ? ORDER BY created_at DESC LIMIT 5'
	)
		.bind(username)
		.all();

	return json({
		username: row.username,
		roast: row.response,
		updatedAt: row.updated_at,
		history: history.results || []
	});
}
