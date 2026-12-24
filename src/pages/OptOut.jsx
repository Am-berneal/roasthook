import { useState } from 'react';
import { optOut } from '../lib/api.js';

export default function OptOut() {
	const [username, setUsername] = useState('');
	const [status, setStatus] = useState('idle');
	const [error, setError] = useState('');

	async function handleSubmit(e) {
		e.preventDefault();
		if (!username.trim()) return;
		setStatus('loading');
		setError('');
		try {
			await optOut(username.trim());
			setStatus('done');
		} catch (err) {
			setError(err.message);
			setStatus('error');
		}
	}

	return (
		<div className="w-full max-w-md mx-auto flex flex-col gap-section">
			<header className="flex flex-col gap-gutter-md">
				<h1 className="font-display text-display-lg-mobile tracking-tight">Opt out</h1>
				<p className="font-body text-body-lg text-on-surface-variant text-pretty">
					RoastHook never requires an account, which also means it has no account to verify
					against. Opting out blocks future roasts and hides anything saved for this username —
					instantly, without a support ticket, and without announcing anywhere that it happened.
				</p>
			</header>

			<article className="rounded-md border border-border-subtle bg-surface-container p-gutter-xl">
				{status !== 'done' ? (
					<form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
						<label className="flex flex-col gap-gutter-xs">
							<span className="font-mono text-mono-sm text-muted-text">GitHub username</span>
							<input
								value={username}
								onChange={(e) => setUsername(e.target.value)}
								type="text"
								placeholder="your-github-username"
								autoComplete="off"
								spellCheck="false"
								className="w-full rounded border border-border-subtle bg-surface px-gutter-lg py-gutter-md font-mono text-mono-md text-on-surface placeholder:text-muted-text transition-colors duration-state-change focus:border-border-focus focus:outline-none focus:ring-1 focus:ring-border-focus"
							/>
						</label>
						{status === 'error' && (
							<p className="text-red-400 font-mono text-mono-sm">{error}</p>
						)}
						<button
							type="submit"
							disabled={status === 'loading'}
							className="inline-flex items-center justify-center rounded bg-roast-orange text-on-roast-orange px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change hover:opacity-90 disabled:opacity-50"
						>
							{status === 'loading' ? 'Opting out…' : 'Opt this profile out'}
						</button>
					</form>
				) : (
					<div className="flex flex-col gap-gutter-md">
						<span className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-success">
							<span className="material-symbols-outlined text-body-md" aria-hidden="true">
								check_circle
							</span>
							@{username} is opted out
						</span>
						<p className="font-body text-body-md text-on-surface-variant text-pretty">
							Its permalink and badge will now behave exactly like a profile that was never
							roasted. There is nothing further to do, and this can't be reversed from here —
							if you change your mind later, that would need a manual database edit by whoever
							runs this instance.
						</p>
					</div>
				)}
			</article>
		</div>
	);
}
