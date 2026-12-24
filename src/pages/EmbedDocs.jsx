import { useState } from 'react';

export default function EmbedDocs() {
	const [username, setUsername] = useState('octocat');
	const [copyLabel, setCopyLabel] = useState('Copy');

	const origin = typeof window !== 'undefined' ? window.location.origin : 'https://roasthook.dev';
	const snippet = `[![RoastHook](${origin}/badge/${username || 'octocat'}.json)](${origin}/r/${
		username || 'octocat'
	})`;

	function copy() {
		navigator.clipboard?.writeText(snippet).catch(() => {});
		setCopyLabel('Copied');
		setTimeout(() => setCopyLabel('Copy'), 1800);
	}

	return (
		<div className="w-full max-w-2xl mx-auto flex flex-col gap-section">
			<header className="flex flex-col gap-gutter-md">
				<h1 className="font-display text-display-lg-mobile tracking-tight">Embed your roast</h1>
				<p className="font-body text-body-lg text-on-surface-variant text-pretty">
					Drop a live, auto-updating roast badge into any GitHub README. The badge reads from the
					same freshness check as the rest of RoastHook, so it only changes when there's actually
					new activity to react to — not on every page load, and not never.
				</p>
			</header>

			<label className="flex flex-col gap-gutter-xs max-w-xs">
				<span className="font-mono text-mono-sm text-muted-text">Your GitHub username</span>
				<input
					value={username}
					onChange={(e) => setUsername(e.target.value)}
					type="text"
					spellCheck="false"
					className="rounded border border-border-subtle bg-surface-container px-gutter-lg py-gutter-sm font-mono text-mono-md text-on-surface-container"
				/>
			</label>

			<section
				aria-label="Markdown snippet"
				className="rounded-md border border-border-subtle bg-surface-container overflow-hidden"
			>
				<div className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-sm border-b border-border-subtle">
					<span className="font-mono text-mono-sm text-muted-text">README.md</span>
					<button
						onClick={copy}
						type="button"
						className="inline-flex items-center gap-gutter-xs rounded-sm px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
					>
						<span className="material-symbols-outlined text-body-md" aria-hidden="true">
							content_copy
						</span>
						<span>{copyLabel}</span>
					</button>
				</div>
				<pre className="px-gutter-lg py-gutter-lg overflow-x-auto">
					<code className="font-mono text-mono-sm text-on-surface-container whitespace-pre-wrap break-all">
						{snippet}
					</code>
				</pre>
			</section>

			<section aria-label="Badge preview" className="flex flex-col items-start gap-gutter-sm">
				<span className="font-mono text-mono-sm text-muted-text">Rendered badge</span>
				<div className="inline-flex items-center rounded-full overflow-hidden border border-border-subtle">
					<span className="bg-surface-container-high text-on-surface px-gutter-md py-gutter-xs font-mono text-mono-sm">
						roast
					</span>
					<span className="bg-roast-orange text-on-roast-orange px-gutter-md py-gutter-xs font-mono text-mono-sm">
						47 "fix: lint" pushes to main, 0 tests
					</span>
				</div>
			</section>

			<section className="flex flex-col gap-gutter-sm border-t border-border-subtle pt-section">
				<h2 className="font-headline text-headline-md">Badge response format</h2>
				<p className="font-body text-body-md text-on-surface-variant text-pretty">
					The badge endpoint speaks the{' '}
					<a
						href="https://shields.io/endpoint"
						target="_blank"
						rel="noreferrer"
						className="text-roast-orange hover:underline"
					>
						shields.io endpoint schema
					</a>{' '}
					directly, so it works as a drop-in with shields.io too if you'd rather route it through
					their rendering instead of RoastHook's own SVG:
				</p>
				<pre className="rounded-md border border-border-subtle bg-surface-container px-gutter-lg py-gutter-lg overflow-x-auto">
					<code className="font-mono text-mono-sm text-on-surface-container">
						{`{\n  "schemaVersion": 1,\n  "label": "roast",\n  "message": "47 \\"fix: lint\\" pushes to main, 0 tests",\n  "color": "orange"\n}`}
					</code>
				</pre>
			</section>
		</div>
	);
}
