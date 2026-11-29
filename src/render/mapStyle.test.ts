import { describe, expect, it } from 'vitest';
import { mapPalettes, type MapPalette } from './mapStyle';
import { isWaterColour } from './water';

const landColours: (keyof MapPalette)[] = [
	'land',
	'grass',
	'wood',
	'wetland',
	'sand',
	'town',
	'industrial',
	'park',
	'building',
	'buildingShadow',
	'roadEdge',
	'road',
	'motorwayEdge',
	'motorway',
	'rail'
];

function looksLikeWater(hex: string): boolean {
	const red = parseInt(hex.slice(1, 3), 16);
	const blue = parseInt(hex.slice(5, 7), 16);
	return isWaterColour(red, blue);
}

describe.each(['day', 'night'] as const)('the %s map colours', (theme) => {
	const palette = mapPalettes[theme];

	it('paint water in a colour the water check sees as water', () => {
		expect(looksLikeWater(palette.water)).toBe(true);
	});

	it.each(landColours)('paint %s in a colour the water check sees as land', (colour) => {
		expect(looksLikeWater(palette[colour])).toBe(false);
	});
});
