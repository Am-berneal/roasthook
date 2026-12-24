import { Link, Outlet, useLocation } from 'react-router-dom';

const links = [
	{ to: '/', label: 'Roast' },
	{ to: '/battle', label: 'Battle' },
	{ to: '/embed', label: 'Embed' },
	{ to: '/action', label: 'Action' }
];

export default function Layout() {
	const { pathname } = useLocation();

	return (
		<div className="min-h-screen bg-surface text-on-surface flex flex-col">
			<header className="w-full border-b border-border-subtle">
				<nav className="max-w-3xl mx-auto w-full flex items-center justify-between px-page-margin py-gutter-md">
					<Link to="/" className="font-display text-headline-md tracking-tight">
						<span className="text-roast-orange">Roast</span>
						<span className="text-hook-green">Hook</span>
					</Link>
					<ul className="flex items-center gap-gutter-lg">
						{links.map((l) => (
							<li key={l.to}>
								<Link
									to={l.to}
									className={`font-mono text-mono-sm transition-colors duration-state-change ${
										pathname === l.to
											? 'text-roast-orange'
											: 'text-on-surface-variant hover:text-on-surface'
									}`}
								>
									{l.label}
								</Link>
							</li>
						))}
					</ul>
				</nav>
			</header>

			<main className="flex-1 w-full px-page-margin py-section">
				<Outlet />
			</main>

			<footer className="w-full border-t border-border-subtle py-gutter-lg">
				<div className="max-w-3xl mx-auto w-full flex flex-wrap items-center justify-center gap-gutter-lg">
					<Link
						to="/opt-out"
						className="font-mono text-mono-sm text-muted-text hover:text-on-surface-variant transition-colors duration-state-change"
					>
						Opt your profile out
					</Link>
					<span className="text-border-subtle" aria-hidden="true">
						·
					</span>
					<a
						href="https://github.com/roasthook/roasthook"
						target="_blank"
						rel="noreferrer"
						className="font-mono text-mono-sm text-muted-text hover:text-on-surface-variant transition-colors duration-state-change"
					>
						Source on GitHub
					</a>
				</div>
			</footer>
		</div>
	);
}
