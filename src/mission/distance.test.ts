import { describe, expect, it } from 'vitest';
import { distanceAwayLabel, kilometresBetween } from './distance';

describe('kilometresBetween', () => {
	it('measures Stockholm to Gothenburg as the crow flies, 397 km', () => {
		const stockholm = { latitude: 59.3293, longitude: 18.0686 };
		const gothenburg = { latitude: 57.7089, longitude: 11.9746 };
		expect(Math.round(kilometresBetween(stockholm, gothenburg))).toBe(397);
	});

	it('is zero for the same spot', () => {
		const kalmar = { latitude: 56.6634, longitude: 16.3568 };
		expect(kilometresBetween(kalmar, kalmar)).toBe(0);
	});
});

describe('distanceAwayLabel', () => {
	it('uses metres, rounded to 10, under a kilometre', () => {
		expect(distanceAwayLabel(0.634)).toBe('630 m away');
		expect(distanceAwayLabel(0.001)).toBe('10 m away');
	});

	it('uses one decimal under 10 km', () => {
		expect(distanceAwayLabel(2.43)).toBe('2.4 km away');
	});

	it('uses whole kilometres from 10 km', () => {
		expect(distanceAwayLabel(398.2)).toBe('398 km away');
		expect(distanceAwayLabel(1234.5)).toBe('1,235 km away');
	});
});
