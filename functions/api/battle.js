import { fetchProfile, fetchRepos } from '../_lib/github.js';
import { generateBattle } from '../_lib/roast.js';

function json(data, init) {
	return new Response(JSON.stringify(data), {
		headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
		status: init?.status || 200
	});
}

async function loadFighter(username, env) {
	const clean = username.trim().replace(/^@/, '');
	const profile = await fetchProfile(clean, env);
	if (!profile) return null;
	const repos = await fetchRepos(clean, env);
	return { profile, repos };
}

export async function onRequestPost({ request, env }) {
	const body = await request.json().catch(() => ({}));
	const { fighter1, fighter2 } = body;
	if (!fighter1 || !fighter2) {
		return json({ message: 'fighter1 and fighter2 usernames are required' }, { status: 400 });
	}

	const [f1, f2] = await Promise.all([loadFighter(fighter1, env), loadFighter(fighter2, env)]);
	if (!f1) return json({ message: `No such GitHub user: ${fighter1}` }, { status: 404 });
	if (!f2) return json({ message: `No such GitHub user: ${fighter2}` }, { status: 404 });

	const battleResult = await generateBattle({ fighter1: f1, fighter2: f2 }, env);

	const winnerUsername = battleResult.winner === 'B' ? f2.profile.login : f1.profile.login;

	return json({
		fighter1: { username: f1.profile.login, roast: battleResult.roastA },
		fighter2: { username: f2.profile.login, roast: battleResult.roastB },
		winner: winnerUsername,
		verdict: battleResult.verdict
	});
}
