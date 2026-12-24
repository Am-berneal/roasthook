function dotClass(i) {
	if (i === 0) return 'bg-roast-orange w-2.5 h-2.5';
	if (i === 1) return 'bg-on-surface-variant w-2 h-2';
	return 'bg-surface-container-high w-2 h-2';
}

export default function RoastHistory({ entries }) {
	if (!entries || entries.length === 0) return null;

	return (
		<ol className="flex flex-col">
			{entries.map((entry, i) => (
				<li key={entry.created_at + i} className="grid grid-cols-[16px_1fr] gap-x-gutter-lg">
					<div className="flex flex-col items-center">
						<span className={`mt-1.5 rounded-full shrink-0 ${dotClass(i)}`} aria-hidden="true" />
						{i < entries.length - 1 && (
							<span className="w-px flex-1 bg-border-subtle my-1" aria-hidden="true" />
						)}
					</div>
					<div className="pb-gutter-xl flex flex-col gap-gutter-xs min-w-0">
						<div className="flex items-baseline justify-between gap-gutter-md">
							<span
								className={`font-mono text-mono-sm tabular-nums ${
									i === 0 ? 'text-roast-orange' : 'text-on-surface-variant'
								}`}
							>
								{entry.relativeTime}
							</span>
							<span className="font-mono text-mono-sm text-muted-text">
								{entry.changeNote}
							</span>
						</div>
						<p
							className={`font-body text-body-md text-pretty ${
								i === 0 ? 'text-on-surface' : 'text-muted-text'
							}`}
						>
							{entry.response}
						</p>
					</div>
				</li>
			))}
		</ol>
	);
}
