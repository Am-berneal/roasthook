import { Link } from 'react-router-dom';

export default function NotFound() {
	return (
		<div className="w-full max-w-md mx-auto flex flex-col items-center text-center gap-gutter-lg py-section">
			<h1 className="font-headline text-headline-md">Nothing to roast here</h1>
			<p className="font-body text-body-md text-on-surface-variant text-pretty">
				Either this profile has never been roasted, or it opted out. RoastHook shows the same
				page either way, so opting out never shows up as a public signal.
			</p>
			<Link
				to="/"
				className="inline-flex items-center justify-center rounded bg-roast-orange text-on-roast-orange px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change hover:opacity-90"
			>
				Roast a profile
			</Link>
		</div>
	);
}
