import { useState } from 'react';

const yamlLines = [
	'name: Refresh RoastHook Badge',
	'on:',
	'  push:',
	'    branches: [main]',
	'  schedule:',
	"    - cron: '0 9 * * 1'",
	'jobs:',
	'  roast:',
	'    runs-on: ubuntu-latest',
	'    steps:',
	'      - uses: roasthook/roasthook-action@v1',
	'        with:',
	'          username: ${{ github.repository_owner }}',
	'          output: assets/roast-badge.svg'
];

export default function ActionDocs() {
	const [copyLabel, setCopyLabel] = useState('Copy');

	function copy() {
		navigator.clipboard?.writeText(yamlLines.join('\n')).catch(() => {});
		setCopyLabel('Copied');
		setTimeout(() => setCopyLabel('Copy'), 1800);
	}

	return (
		<div className="w-full max-w-2xl mx-auto flex flex-col gap-section">
			<header className="flex flex-col gap-gutter-md">
				<h1 className="font-display text-display-lg-mobile tracking-tight">
					Add RoastHook to your workflow
				</h1>
				<p className="font-body text-body-lg text-on-surface-variant text-pretty">
					Wire RoastHook directly into CI so it re-roasts your profile and commits a fresh badge
					on push or on a schedule, without anyone visiting the site. This is the same freshness
					check the badge endpoint already does — the action just runs it from your own repo
					instead of on every badge request.
				</p>
			</header>

			<section
				aria-label="GitHub Actions workflow YAML"
				className="rounded-md border border-border-subtle bg-surface-container overflow-hidden"
			>
				<div className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-sm border-b border-border-subtle">
					<span className="font-mono text-mono-sm text-muted-text">
						.github/workflows/roasthook.yml
					</span>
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
				<pre className="py-gutter-lg px-gutter-lg font-mono text-mono-sm overflow-x-auto">
					<code className="text-on-surface-container whitespace-pre">{yamlLines.join('\n')}</code>
				</pre>
			</section>

			<section
				aria-label="Action triggers and output"
				className="flex flex-wrap items-center gap-gutter-xl"
			>
				<div className="inline-flex items-center gap-gutter-sm">
					<span className="material-symbols-outlined text-body-lg text-roast-orange" aria-hidden="true">
						commit
					</span>
					<span className="font-mono text-mono-sm text-on-surface-variant">on push</span>
				</div>
				<div className="inline-flex items-center gap-gutter-sm">
					<span className="material-symbols-outlined text-body-lg text-roast-orange" aria-hidden="true">
						schedule
					</span>
					<span className="font-mono text-mono-sm text-on-surface-variant">on schedule</span>
				</div>
				<div className="inline-flex items-center gap-gutter-sm">
					<span className="material-symbols-outlined text-body-lg text-success" aria-hidden="true">
						check_circle
					</span>
					<span className="font-mono text-mono-sm text-on-surface-variant">commits updated badge</span>
				</div>
			</section>

			<section className="flex flex-col gap-gutter-sm border-t border-border-subtle pt-section">
				<h2 className="font-headline text-headline-md">What the action actually does</h2>
				<p className="font-body text-body-md text-on-surface-variant text-pretty">
					It calls the same <code className="font-mono text-mono-sm">/badge/:username.json</code>{' '}
					endpoint this site serves, converts the response into an SVG, and commits it to the
					path you give it. It needs no secret beyond the default{' '}
					<code className="font-mono text-mono-sm">GITHUB_TOKEN</code> to open the commit — the
					roast generation itself runs on RoastHook's own infrastructure, not in your CI minutes.
				</p>
			</section>
		</div>
	);
}
