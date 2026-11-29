import { describe, expect, it } from 'vitest';
import { normalisedQuery, placeName, placesFromPhotonResults } from './placeSearch';

function feature(longitude: number, latitude: number, properties: Record<string, unknown>) {
	return {
		type: 'Feature',
		geometry: { type: 'Point', coordinates: [longitude, latitude] },
		properties
	};
}

describe('placeName', () => {
	it('names a landmark with its city', () => {
		expect(placeName({ name: 'Kalmar slott', city: 'Kalmar', country: 'Sweden' })).toBe(
			'Kalmar slott, Kalmar'
		);
	});

	it('names a street address with its house number and city', () => {
		expect(placeName({ street: 'Storgatan', housenumber: '1', city: 'Kalmar' })).toBe(
			'Storgatan 1, Kalmar'
		);
	});

	it('names a city with its country', () => {
		expect(placeName({ name: 'Kalmar', city: 'Kalmar', country: 'Sweden' })).toBe('Kalmar, Sweden');
	});

	it('names a country on its own', () => {
		expect(placeName({ name: 'Sweden', country: 'Sweden' })).toBe('Sweden');
	});
});

describe('placesFromPhotonResults', () => {
	it('turns each result into a place, reading coordinates as longitude then latitude', () => {
		const results = {
			type: 'FeatureCollection',
			features: [
				feature(16.3552, 56.658, { name: 'Kalmar slott', city: 'Kalmar', country: 'Sweden' }),
				feature(16.6346, 56.8654, { name: 'Sollidens slott', city: 'Borgholm', country: 'Sweden' })
			]
		};
		expect(placesFromPhotonResults(results)).toEqual([
			{ name: 'Kalmar slott, Kalmar', latitude: 56.658, longitude: 16.3552 },
			{ name: 'Sollidens slott, Borgholm', latitude: 56.8654, longitude: 16.6346 }
		]);
	});

	it('keeps only the first of results with the same name', () => {
		const results = {
			features: [
				feature(16.36, 56.66, { name: 'Kalmar', country: 'Sweden' }),
				feature(16.37, 56.67, { name: 'Kalmar', country: 'Sweden' })
			]
		};
		expect(placesFromPhotonResults(results)).toHaveLength(1);
	});

	it('skips malformed results', () => {
		expect(placesFromPhotonResults({ message: 'Bad request' })).toEqual([]);
		expect(
			placesFromPhotonResults({
				features: [
					{ geometry: { coordinates: ['east', 'north'] }, properties: { name: 'X' } },
					feature(16, 95, { name: 'Too far north' }),
					feature(16, 56, {})
				]
			})
		).toEqual([]);
	});
});

describe('normalisedQuery', () => {
	it('ignores case and extra spaces, so the same search is never sent twice', () => {
		expect(normalisedQuery('  Kalmar   Castle ')).toBe(normalisedQuery('kalmar castle'));
	});
});
