import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSavedRoast } from '../lib/api.js';
import { relativeTime } from '../lib/time.js';
import RoastHistory from '../components/RoastHistory.jsx';
import NotFound from './NotFound.jsx';

export default function Permalink() {
	const { username } = useParams();
	const [state, setState] = useState({ status: 'loading', data: null });
	const [historyOpen, setHistoryOpen] = useState(false);

	useEffect(() => {
		let cancelled = false;
		setState({ status: 'loading', data: null });
		getSavedRoast(username)
			.then((data) => !cancelled && setState({ status: 'done', data }))
			.catch(() => !cancelled && setState({ status: 'not_found', data: null }));
		return () => {
			cancelled = true;
		};
	}, [username]);

	if (state.status === 'not_found') return <Navigate to="/404" replace state={{ from: username }} />;
	if (state.status === 'loading') {
		return (
			<p className="font-mono text-mono-sm text-muted-text text-center">Loading @{username}…</p>
		);
	}

	const { data } = state;
	const history = (data.history || []).map((h, i) => ({
		...h,
		relativeTime: relativeTime(h.created_at),
		changeNote:
			i === 0
				? 'latest roast'
				: h.response === data.history[i - 1]?.response
					? 'roast unchanged — no new activity'
					: 'activity detected since previous roast'
	}));

	return (
		<div className="w-full max-w-xl mx-auto flex flex-col items-center gap-section">
			<article className="w-full rounded-md border border-border-subtle bg-surface-container p-gutter-xl flex flex-col gap-gutter-lg">
				<header className="flex items-center justify-between gap-gutter-md pb-gutter-md border-b border-border-subtle">
					<span className="font-mono text-mono-md">@{data.username}</span>
					<span className="font-mono text-mono-sm text-muted-text tabular-nums">
						updated {relativeTime(data.updatedAt)}
					</span>
				</header>

				<p className="font-body text-body-lg text-on-surface-container text-pretty">{data.roast}</p>

				{history.length > 1 && (
					<section className="pt-gutter-md border-t border-border-subtle flex flex-col gap-gutter-md">
						<button
							type="button"
							onClick={() => setHistoryOpen((o) => !o)}
							aria-expanded={historyOpen}
							className="w-full flex items-center justify-between gap-gutter-sm text-left text-on-surface-variant hover:text-on-surface"
						>
							<span className="font-mono text-mono-sm">Roast history ({history.length})</span>
							<span
								className="material-symbols-outlined text-body-lg text-muted-text transition-transform duration-state-change"
								style={{ transform: historyOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
								aria-hidden="true"
							>
								expand_more
							</span>
						</button>
						{historyOpen && <RoastHistory entries={history} />}
					</section>
				)}
			</article>

			<Link to="/" className="font-mono text-mono-sm text-roast-orange hover:underline">
				← Roast another profile
			</Link>
		</div>
	);
}
