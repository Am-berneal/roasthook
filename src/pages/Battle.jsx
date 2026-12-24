import { useState } from 'react';
import { battle } from '../lib/api.js';

function FighterCard({ fighter, isWinner }) {
	return (
		<article
			className={`flex-1 rounded-md border p-gutter-lg flex flex-col gap-gutter-md ${
				isWinner ? 'border-success' : 'border-border-subtle'
			}`}
		>
			<header className="flex items-center justify-between gap-gutter-sm">
				<span
					className={`font-mono text-mono-md ${isWinner ? 'text-on-surface' : 'text-muted-text'}`}
				>
					@{fighter.username}
				</span>
				{isWinner && (
					<span className="inline-flex items-center rounded-full bg-success text-on-success px-gutter-md py-gutter-xs font-label text-label-sm">
						Winner
					</span>
				)}
			</header>
			<p
				className={`font-body text-body-md text-pretty ${
					isWinner ? 'text-on-surface-container' : 'text-muted-text'
				}`}
			>
				{fighter.roast}
			</p>
		</article>
	);
}

export default function Battle() {
	const [fighter1, setFighter1] = useState('');
	const [fighter2, setFighter2] = useState('');
	const [status, setStatus] = useState('idle');
	const [result, setResult] = useState(null);
	const [error, setError] = useState('');

	async function handleSubmit(e) {
		e.preventDefault();
		if (!fighter1.trim() || !fighter2.trim()) return;
		setStatus('loading');
		setError('');
		try {
			const data = await battle(fighter1.trim(), fighter2.trim());
			setResult(data);
			setStatus('done');
		} catch (err) {
			setError(err.message);
			setStatus('error');
		}
	}

	return (
		<div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-section">
			<header className="flex flex-col items-center text-center gap-gutter-md">
				<h1 className="font-display text-display-lg-mobile tracking-tight">Roast battle</h1>
				<p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
					Two profiles, one model, one verdict. Each fighter gets roasted from their own real
					activity, then the model picks a winner and says why — no coin flip, no hardcoded
					outcome.
				</p>
			</header>

			<form
				onSubmit={handleSubmit}
				className="w-full max-w-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md"
			>
				<input
					value={fighter1}
					onChange={(e) => setFighter1(e.target.value)}
					type="text"
					placeholder="Fighter 1"
					autoComplete="off"
					spellCheck="false"
					className="flex-1 rounded border border-border-subtle bg-surface-container px-gutter-lg py-gutter-md font-mono text-mono-md text-on-surface-container placeholder:text-muted-text transition-colors duration-state-change focus:border-border-focus focus:outline-none focus:ring-1 focus:ring-border-focus"
				/>
				<span className="font-label text-label-sm text-muted-text text-center shrink-0">VS</span>
				<input
					value={fighter2}
					onChange={(e) => setFighter2(e.target.value)}
					type="text"
					placeholder="Fighter 2"
					autoComplete="off"
					spellCheck="false"
					className="flex-1 rounded border border-border-subtle bg-surface-container px-gutter-lg py-gutter-md font-mono text-mono-md text-on-surface-container placeholder:text-muted-text transition-colors duration-state-change focus:border-border-focus focus:outline-none focus:ring-1 focus:ring-border-focus"
				/>
				<button
					type="submit"
					disabled={status === 'loading'}
					className="shrink-0 inline-flex items-center justify-center rounded bg-roast-orange text-on-roast-orange px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change hover:opacity-90 disabled:opacity-50"
				>
					{status === 'loading' ? 'Battling…' : 'Start battle'}
				</button>
			</form>

			{status === 'error' && <p className="text-red-400 font-mono text-mono-sm">{error}</p>}

			{result && (
				<div className="w-full flex flex-col gap-gutter-lg">
					<div className="flex flex-col sm:flex-row gap-gutter-lg">
						<FighterCard
							fighter={result.fighter1}
							isWinner={result.winner === result.fighter1.username}
						/>
						<FighterCard
							fighter={result.fighter2}
							isWinner={result.winner === result.fighter2.username}
						/>
					</div>
					<p className="font-mono text-mono-sm text-muted-text text-center">{result.verdict}</p>
				</div>
			)}

			<p className="font-mono text-mono-sm text-muted-text">
				Battles are not cached — win margins change too fast between two moving profiles for a
				stored result to mean much, so every battle calls the model fresh.
			</p>
		</div>
	);
}
