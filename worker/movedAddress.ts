const oldHost = 'mission-creep.tiberius-gherac.workers.dev';
const siteOrigin = 'https://mission-creep.tiberiusgh.com';

export function movedAddress(method: string, url: URL): string | null {
	if (url.hostname !== oldHost) return null;
	if (method !== 'GET' && method !== 'HEAD') return null;
	if (url.pathname.startsWith('/api/')) return null;
	return siteOrigin + url.pathname + url.search;
}
