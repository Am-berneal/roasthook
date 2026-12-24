// Roast generation via OpenAI. Kept separate from the route so the
// freshness/caching logic can be unit-tested without hitting OpenAI.

export async function generateRoast({ profile, repos }, env) {
	const topRepos = repos
		.slice(0, 5)
		.map((r) => `- ${r.name} (${r.language ?? 'no language set'}, ${r.stargazers_count}★, pushed ${r.pushed_at})`)
		.join('\n');

	const prompt = `You are a witty but not cruel code reviewer roasting a developer's GitHub profile.
Username: ${profile.login}
Bio: ${profile.bio ?? '(none)'}
Public repos: ${profile.public_repos}
Followers: ${profile.followers}
Recent repos:
${topRepos || '(no public repos)'}

Write a short, funny, specific roast (3-5 sentences). Reference at least one concrete detail above. Keep it mean-spirited but not hateful, no slurs, no personal attacks unrelated to code.`;

	const res = await fetch('https://api.openai.com/v1/chat/completions', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${env.OPENAI_API_KEY}`
		},
		body: JSON.stringify({
			model: 'gpt-4o-mini',
			messages: [{ role: 'user', content: prompt }],
			temperature: 0.9
		})
	});

	if (!res.ok) {
		throw new Error(`OpenAI request failed: ${res.status} ${await res.text()}`);
	}

	const data = await res.json();
	return data.choices[0].message.content.trim();
}

function summarizeFighter({ profile, repos }) {
	const topRepos = repos
		.slice(0, 5)
		.map((r) => `- ${r.name} (${r.language ?? 'no language set'}, ${r.stargazers_count}★, pushed ${r.pushed_at})`)
		.join('\n');
	return `Username: ${profile.login}
Bio: ${profile.bio ?? '(none)'}
Public repos: ${profile.public_repos}
Followers: ${profile.followers}
Recent repos:
${topRepos || '(no public repos)'}`;
}

// Battle mode: one model call, two fighters, one winner. Not cached - two
// profiles moving independently makes a stored "battle result" meaningless
// within hours, unlike a single-profile roast.
export async function generateBattle({ fighter1, fighter2 }, env) {
	const prompt = `You are judging a lighthearted "roast battle" between two developers' GitHub profiles. Roast each one individually (2-4 sentences each, specific, funny, not hateful, no slurs), then decide who got roasted harder and say why in one sentence.

Fighter A:
${summarizeFighter(fighter1)}

Fighter B:
${summarizeFighter(fighter2)}

Respond with ONLY valid JSON, no markdown fences, in exactly this shape:
{"roastA": "...", "roastB": "...", "winner": "A" | "B", "verdict": "one sentence explaining the call"}`;

	const res = await fetch('https://api.openai.com/v1/chat/completions', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${env.OPENAI_API_KEY}`
		},
		body: JSON.stringify({
			model: 'gpt-4o-mini',
			messages: [{ role: 'user', content: prompt }],
			temperature: 0.9,
			response_format: { type: 'json_object' }
		})
	});

	if (!res.ok) {
		throw new Error(`OpenAI request failed: ${res.status} ${await res.text()}`);
	}

	const data = await res.json();
	const parsed = JSON.parse(data.choices[0].message.content);
	return {
		roastA: parsed.roastA?.trim() ?? '',
		roastB: parsed.roastB?.trim() ?? '',
		winner: parsed.winner === 'B' ? 'B' : 'A',
		verdict: parsed.verdict?.trim() ?? ''
	};
}
