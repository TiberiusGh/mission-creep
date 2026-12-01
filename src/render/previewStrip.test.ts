import { describe, expect, it } from 'vitest';
import { pinHeightFraction } from './layout';
import { stripImageTop } from './previewStrip';

describe('stripImageTop', () => {
	it('moves a tall image up so the pin sits in the middle of the strip', () => {
		const imageHeight = 693;
		const pinHeight = imageHeight * pinHeightFraction('story');
		expect(stripImageTop(imageHeight, pinHeight, 240)).toBeCloseTo(120 - pinHeight);
	});

	it('never shows empty space above or below the image', () => {
		expect(stripImageTop(693, 30, 240)).toBe(0);
		expect(stripImageTop(693, 680, 240)).toBe(240 - 693);
	});

	it('centres an image shorter than the strip', () => {
		expect(stripImageTop(220, 103, 240)).toBe(10);
	});

	it('leaves an image that fills the strip exactly where it is', () => {
		expect(stripImageTop(240, 110, 240)).toBe(0);
	});
});

describe('pinHeightFraction', () => {
	it('is just under halfway down in every format', () => {
		for (const format of ['story', 'post', 'wide'] as const) {
			expect(pinHeightFraction(format)).toBeGreaterThan(0.4);
			expect(pinHeightFraction(format)).toBeLessThan(0.5);
		}
	});
});
