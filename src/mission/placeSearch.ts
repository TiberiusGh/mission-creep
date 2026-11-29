import type { Place } from './places';

const photonUrl = 'https://photon.komoot.io/api/';
const suggestionCount = 5;

const rememberedSuggestions = new Map<string, Place[]>();

export async function suggestPlaces(
	query: string,
	near: Place | null,
	signal: AbortSignal
): Promise<Place[]> {
	const key = `${normalisedQuery(query)}|${near?.name ?? ''}`;
	const remembered = rememberedSuggestions.get(key);
	if (remembered !== undefined) return remembered;
	const parameters = new URLSearchParams({
		q: query.trim(),
		limit: String(suggestionCount),
		lang: 'en'
	});
	if (near !== null) {
		parameters.set('lat', String(near.latitude));
		parameters.set('lon', String(near.longitude));
	}
	const response = await fetch(`${photonUrl}?${parameters}`, {
		signal,
		headers: { Accept: 'application/json' }
	});
	if (!response.ok) throw new Error(`The place search answered ${response.status}.`);
	const places = placesFromPhotonResults(await response.json());
	rememberedSuggestions.set(key, places);
	return places;
}

export function normalisedQuery(query: string): string {
	return query.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function placesFromPhotonResults(results: unknown): Place[] {
	if (!isRecord(results) || !Array.isArray(results.features)) return [];
	const places = results.features.flatMap((feature: unknown) => {
		const place = placeFromFeature(feature);
		return place === null ? [] : [place];
	});
	return places.filter(
		(place, index) => places.findIndex((other) => other.name === place.name) === index
	);
}

export function placeName(properties: Record<string, unknown>): string {
	const main = mainName(properties);
	const city = textOf(properties.city);
	const context = city !== '' && city !== main ? city : textOf(properties.country);
	if (context === '' || context === main) return main;
	return `${main}, ${context}`;
}

function mainName(properties: Record<string, unknown>): string {
	const name = textOf(properties.name);
	if (name !== '') return name;
	const street = textOf(properties.street);
	const houseNumber = textOf(properties.housenumber);
	if (street !== '' && houseNumber !== '') return `${street} ${houseNumber}`;
	if (street !== '') return street;
	return textOf(properties.city) || textOf(properties.country);
}

function placeFromFeature(feature: unknown): Place | null {
	if (!isRecord(feature) || !isRecord(feature.geometry) || !isRecord(feature.properties)) {
		return null;
	}
	const coordinates = feature.geometry.coordinates;
	if (!Array.isArray(coordinates)) return null;
	const longitude = Number(coordinates[0]);
	const latitude = Number(coordinates[1]);
	if (!isLatitude(latitude) || !isLongitude(longitude)) return null;
	const name = placeName(feature.properties);
	if (name === '') return null;
	return { name, latitude, longitude };
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

function textOf(value: unknown): string {
	return typeof value === 'string' ? value.trim() : '';
}

function isLatitude(value: number): boolean {
	return Number.isFinite(value) && Math.abs(value) <= 85;
}

function isLongitude(value: number): boolean {
	return Number.isFinite(value) && Math.abs(value) <= 180;
}
