import { describe, expect, it } from 'vitest';
import { normalisedQuery, placeFromSearchResults, shortPlaceName } from './placeSearch';

describe('shortPlaceName', () => {
	it('keeps the first two parts of a place name', () => {
		expect(shortPlaceName('Kalmar, Kalmar kommun, Kalmar län, Sverige')).toBe(
			'Kalmar, Kalmar kommun'
		);
	});

	it('puts a leading house number after its street', () => {
		expect(shortPlaceName('1, Storgatan, Kvarnholmen, Kalmar, Sverige')).toBe(
			'Storgatan 1, Kvarnholmen'
		);
	});

	it('keeps a one-part name as it is', () => {
		expect(shortPlaceName('Miami Beach')).toBe('Miami Beach');
	});
});

describe('placeFromSearchResults', () => {
	it('turns the first search result into a place', () => {
		const results = [
			{ lat: '56.6616', lon: '16.3616', display_name: 'Kalmar, Kalmar kommun, Sverige' },
			{ lat: '0', lon: '0', display_name: 'Somewhere else' }
		];
		expect(placeFromSearchResults(results)).toEqual({
			name: 'Kalmar, Kalmar kommun',
			latitude: 56.6616,
			longitude: 16.3616
		});
	});

	it('finds nothing in an empty or malformed answer', () => {
		expect(placeFromSearchResults([])).toBeNull();
		expect(placeFromSearchResults({ error: 'Bad request' })).toBeNull();
		expect(placeFromSearchResults([{ lat: 'north', lon: '16', display_name: 'X' }])).toBeNull();
		expect(placeFromSearchResults([{ lat: '95', lon: '16', display_name: 'X' }])).toBeNull();
	});
});

describe('normalisedQuery', () => {
	it('ignores case and extra spaces, so the same search is never sent twice', () => {
		expect(normalisedQuery('  Kalmar   Castle ')).toBe(normalisedQuery('kalmar castle'));
	});
});
