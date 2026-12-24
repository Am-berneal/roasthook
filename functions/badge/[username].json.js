function json(data, init) {
	return new Response(JSON.stringify(data), {
		headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
		status: init?.status || 200
	});
}

// shields.io "endpoint" badge schema: https://shields.io/endpoint
// Usage in a README:
// [![roast](https://roasthook.dev/badge/USERNAME.json)](https://roasthook.dev/r/USERNAME)
export async function onRequestGet({ params, env }) {
	const username = decodeURIComponent(params.username).replace(/^@/, '');

	const row = await env.DB.prepare('SELECT response, opted_out FROM roasts WHERE username = ?')
		.bind(username)
		.first();

	if (!row || row.opted_out) {
		return json(
			{ schemaVersion: 1, label: 'roast', message: 'not roasted yet', color: 'lightgrey' },
			{ headers: { 'Cache-Control': 'public, max-age=60' } }
		);
	}

	const snippet = row.response.length > 40 ? row.response.slice(0, 37) + '…' : row.response;

	return json(
		{ schemaVersion: 1, label: 'roast', message: snippet, color: 'orange' },
		{ headers: { 'Cache-Control': 'public, max-age=300' } }
	);
}
