import { describe, expect, it } from 'vitest';
import { randomPlaceOtherThan, randomPlaces } from './places';

describe('randomPlaceOtherThan', () => {
	it('picks one of the hand-picked places', () => {
		expect(randomPlaces).toContain(randomPlaceOtherThan(null, () => 0.5));
	});

	it('never picks the place that is already shown', () => {
		for (const current of randomPlaces) {
			for (const roll of [0, 0.25, 0.5, 0.75, 0.999]) {
				expect(randomPlaceOtherThan(current, () => roll).name).not.toBe(current.name);
			}
		}
	});

	it('only lists real coordinates', () => {
		for (const place of randomPlaces) {
			expect(Math.abs(place.latitude)).toBeLessThanOrEqual(85);
			expect(Math.abs(place.longitude)).toBeLessThanOrEqual(180);
		}
	});
});
