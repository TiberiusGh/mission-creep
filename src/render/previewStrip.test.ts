import { describe, expect, it } from 'vitest';
import { pinHeightFraction } from './layout';
import { partlyHiddenStripImageTop, stripImageTop } from './previewStrip';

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

describe('partlyHiddenStripImageTop', () => {
	it('keeps the pin in the middle of the part of the strip still on screen', () => {
		const imageHeight = 693;
		const pinHeight = 325;
		const stripHeight = 358;
		const visibleHeight = 180;
		const top = partlyHiddenStripImageTop(imageHeight, pinHeight, stripHeight, visibleHeight);
		const hiddenAbove = stripHeight - visibleHeight;
		expect(top + pinHeight).toBe(hiddenAbove + visibleHeight / 2);
	});

	it('matches the whole strip when none of it is hidden', () => {
		expect(partlyHiddenStripImageTop(693, 325, 358, 358)).toBe(stripImageTop(693, 325, 358));
	});
});
