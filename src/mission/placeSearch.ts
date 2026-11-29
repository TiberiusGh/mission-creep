import type { Place } from './places';

const searchUrl = 'https://nominatim.openstreetmap.org/search';
const minimumGapBetweenSearches = 1100;

const searchedPlaces = new Map<string, Place | null>();
let nextSearchAllowedAt = 0;

export async function findPlace(query: string): Promise<Place | null> {
	const key = normalisedQuery(query);
	if (searchedPlaces.has(key)) return searchedPlaces.get(key) ?? null;
	await waitForSearchSlot();
	const parameters = new URLSearchParams({ q: query.trim(), format: 'jsonv2', limit: '1' });
	const response = await fetch(`${searchUrl}?${parameters}`, {
		headers: { Accept: 'application/json' }
	});
	if (!response.ok) throw new Error(`The map search answered ${response.status}.`);
	const place = placeFromSearchResults(await response.json());
	searchedPlaces.set(key, place);
	return place;
}

export function normalisedQuery(query: string): string {
	return query.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function placeFromSearchResults(results: unknown): Place | null {
	if (!Array.isArray(results) || results.length === 0) return null;
	const first: unknown = results[0];
	if (typeof first !== 'object' || first === null) return null;
	const { lat, lon, display_name: displayName } = first as Record<string, unknown>;
	const latitude = Number(lat);
	const longitude = Number(lon);
	if (typeof displayName !== 'string') return null;
	if (!isLatitude(latitude) || !isLongitude(longitude)) return null;
	return { name: shortPlaceName(displayName), latitude, longitude };
}

export function shortPlaceName(displayName: string): string {
	const parts = displayName.split(',').map((part) => part.trim());
	if (/^\d+[a-z]?$/i.test(parts[0]) && parts.length >= 3) {
		return `${parts[1]} ${parts[0]}, ${parts[2]}`;
	}
	return parts.slice(0, 2).join(', ');
}

function isLatitude(value: number): boolean {
	return Number.isFinite(value) && Math.abs(value) <= 85;
}

function isLongitude(value: number): boolean {
	return Number.isFinite(value) && Math.abs(value) <= 180;
}

async function waitForSearchSlot(): Promise<void> {
	const startAt = Math.max(Date.now(), nextSearchAllowedAt);
	nextSearchAllowedAt = startAt + minimumGapBetweenSearches;
	const wait = startAt - Date.now();
	if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
}
