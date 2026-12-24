async function request(path, options) {
	const res = await fetch(path, options);
	const isJson = res.headers.get('content-type')?.includes('application/json');
	const data = isJson ? await res.json() : null;
	if (!res.ok) {
		const err = new Error(data?.message || `Request failed: ${res.status}`);
		err.status = res.status;
		throw err;
	}
	return data;
}

export function roastProfile(username) {
	return request('/api/roast', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ username })
	});
}

export function getSavedRoast(username) {
	return request(`/api/roast/${encodeURIComponent(username)}`);
}

export function optOut(username) {
	return request('/api/opt-out', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ username })
	});
}

export function battle(fighter1, fighter2) {
	return request('/api/battle', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ fighter1, fighter2 })
	});
}
