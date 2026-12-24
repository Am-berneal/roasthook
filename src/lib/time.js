export function relativeTime(isoString) {
	if (!isoString) return 'just now';
	const diffMs = Date.now() - new Date(isoString.replace(' ', 'T') + 'Z').getTime();
	const minutes = Math.round(diffMs / 60000);
	if (minutes < 1) return 'just now';
	if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
	const hours = Math.round(minutes / 60);
	if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
	const days = Math.round(hours / 24);
	if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
	const months = Math.round(days / 30);
	return `${months} month${months === 1 ? '' : 's'} ago`;
}
