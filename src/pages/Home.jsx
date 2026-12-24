import { useState } from 'react';
import { Link } from 'react-router-dom';
import { roastProfile } from '../lib/api.js';

const faqs = [
	{
		q: 'Why does this exist when a dozen roast tools already do this?',
		a: "Every one we checked has the same two problems: the roast gets cached forever (fix your profile, it still shows the old joke), and there's no real way to opt out short of filing a GitHub issue and waiting for a maintainer. RoastHook checks your actual public activity before deciding whether to re-roast, and opting out is instant and self-serve."
	},
	{
		q: "How does it know when to re-roast without a webhook?",
		a: "GitHub doesn't let a stranger's webhook subscribe to your profile without you installing an app first — that would kill the 'paste any username' experience this category runs on. Instead, RoastHook polls GitHub's public events feed, which is built for exactly this: unchanged profiles cost nothing to re-check, and a roast only regenerates when something you actually did shows up."
	},
	{
		q: 'Is the freshness instant?',
		a: "No — GitHub's own docs say public event latency can run from 30 seconds to a few hours depending on load. RoastHook is activity-aware, not real-time. If you push and refresh immediately, you might still see the old roast for a bit."
	},
	{
		q: 'Can I get my profile removed?',
		a: 'Yes, any time, with no form to wait on — see "Opt your profile out" below. Once opted out, the share link and badge both quietly stop working instead of announcing that you opted out.'
	}
];

export default function Home() {
	const [username, setUsername] = useState('');
	const [status, setStatus] = useState('idle');
	const [result, setResult] = useState(null);
	const [error, setError] = useState('');
	const [shareLabel, setShareLabel] = useState('Shareable link →');

	async function handleSubmit(e) {
		e.preventDefault();
		if (!username.trim()) return;
		setStatus('loading');
		setError('');
		try {
			const data = await roastProfile(username.trim());
			setResult(data);
			setStatus('done');
		} catch (err) {
			setError(err.message);
			setStatus('error');
		}
	}

	function copyShareLink() {
		if (!result) return;
		const url = `${window.location.origin}/r/${result.username}`;
		navigator.clipboard?.writeText(url).catch(() => {});
		setShareLabel('Link copied →');
		setTimeout(() => setShareLabel('Shareable link →'), 1800);
	}

	return (
		<div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-section">
			<header className="flex flex-col items-center text-center gap-gutter-md">
				<h1 className="font-display text-display-lg-mobile sm:text-display-lg tracking-tight">
					<span className="text-roast-orange">Roast</span>
					<span className="text-hook-green">Hook</span>
				</h1>
				<p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
					Notices new GitHub activity automatically instead of serving the same stale roast
					forever. Paste a username, no login required — for you or for anyone else's profile.
				</p>
			</header>

			<form
				onSubmit={handleSubmit}
				className="w-full max-w-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md"
			>
				<label className="flex-1 flex flex-col">
					<span className="sr-only">GitHub username</span>
					<input
						value={username}
						onChange={(e) => setUsername(e.target.value)}
						type="text"
						placeholder="github-username"
						autoComplete="off"
						spellCheck="false"
						className="w-full rounded border border-border-subtle bg-surface-container px-gutter-lg py-gutter-md font-mono text-mono-md text-on-surface-container placeholder:text-muted-text transition-colors duration-state-change focus:border-border-focus focus:outline-none focus:ring-1 focus:ring-border-focus"
					/>
				</label>
				<button
					type="submit"
					disabled={status === 'loading'}
					className="shrink-0 inline-flex items-center justify-center rounded bg-roast-orange text-on-roast-orange px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change hover:opacity-90 disabled:opacity-50"
				>
					{status === 'loading' ? 'Roasting…' : 'Roast'}
				</button>
			</form>

			{status === 'error' && <p className="text-red-400 font-mono text-mono-sm">{error}</p>}

			{result && (
				<article className="w-full max-w-xl rounded-md border border-border-subtle bg-surface-container p-gutter-xl flex flex-col gap-gutter-lg">
					<p className="font-body text-body-lg text-on-surface-container text-pretty">
						{result.roast}
					</p>
					<footer className="flex items-center justify-between gap-gutter-md pt-gutter-md border-t border-border-subtle">
						<span className="font-mono text-mono-sm text-hook-green">
							{result.cached ? 'from cache (still fresh)' : 'freshly generated'}
						</span>
						<button
							onClick={copyShareLink}
							className="font-mono text-mono-sm text-roast-orange hover:underline"
						>
							{shareLabel}
						</button>
					</footer>
				</article>
			)}

			<section className="w-full flex flex-col gap-gutter-md border-t border-border-subtle pt-section">
				<h2 className="font-headline text-headline-md">How the freshness check works</h2>
				<p className="font-body text-body-md text-on-surface-variant text-pretty">
					Most GitHub-roast tools fall into one of two traps: cache a roast forever, so it goes
					stale the moment you clean up your profile, or regenerate on every single page view,
					which is slow and burns API budget for no reason. RoastHook does neither. Every roast
					check calls GitHub's public events feed for that username — a cheap, poll-friendly
					endpoint that costs nothing when nothing changed. Only when a newer public event shows
					up than the one recorded with your last roast does it bother calling the model again.
					That is also why there is no "live" webhook here: GitHub only lets webhooks subscribe
					to repos or accounts you administer, so a frictionless "roast anyone" tool has to poll
					instead of push — a deliberate trade, not an oversight.
				</p>
			</section>

			<section className="w-full flex flex-col gap-gutter-lg border-t border-border-subtle pt-section">
				<h2 className="font-headline text-headline-md">Frequently asked</h2>
				<dl className="flex flex-col gap-gutter-lg">
					{faqs.map((item) => (
						<div key={item.q} className="flex flex-col gap-gutter-xs">
							<dt className="font-mono text-mono-md text-on-surface">{item.q}</dt>
							<dd className="font-body text-body-md text-on-surface-variant text-pretty">
								{item.a}
							</dd>
						</div>
					))}
				</dl>
				<p className="font-mono text-mono-sm text-muted-text">
					Want to compare two profiles instead?{' '}
					<Link to="/battle" className="text-roast-orange hover:underline">
						Try a roast battle →
					</Link>
				</p>
			</section>
		</div>
	);
}
