import { describe, expect, it } from 'vitest';
import { kilometresBetween } from '../mission/distance';
import { iconsAroundThePin, worldwideIcons, type MarkArea } from './inviteMapMarks';

const pinZone = { x: 150, y: 200, width: 90, height: 90 };
const everywhereLand: MarkArea = {
	width: 390,
	height: 470,
	pin: { x: 195, y: 245 },
	keepOut: [pinZone],
	isLand: () => true,
	seed: 42
};

describe('iconsAroundThePin', () => {
	it('places a handful of icons near the pin, inside the map', () => {
		const icons = iconsAroundThePin(everywhereLand);
		expect(icons.length).toBeGreaterThanOrEqual(4);
		expect(icons.length).toBeLessThanOrEqual(5);
		for (const icon of icons) {
			expect(Math.hypot(icon.x - 195, icon.y - 245)).toBeLessThanOrEqual(180);
			expect(icon.x).toBeGreaterThan(0);
			expect(icon.x).toBeLessThan(390);
			expect(icon.y).toBeGreaterThan(0);
			expect(icon.y).toBeLessThan(470);
		}
	});

	it('keeps clear of the pin', () => {
		for (const icon of iconsAroundThePin(everywhereLand)) {
			const insidePinZone =
				icon.x > pinZone.x &&
				icon.x < pinZone.x + pinZone.width &&
				icon.y > pinZone.y &&
				icon.y < pinZone.y + pinZone.height;
			expect(insidePinZone).toBe(false);
		}
	});

	it('puts nothing on water', () => {
		const westIsSea = { ...everywhereLand, isLand: (x: number) => x > 195 };
		const icons = iconsAroundThePin(westIsSea);
		expect(icons.length).toBeGreaterThan(0);
		for (const icon of icons) expect(icon.x).toBeGreaterThan(195);
	});

	it('places nothing when the whole view is water', () => {
		expect(iconsAroundThePin({ ...everywhereLand, isLand: () => false })).toEqual([]);
	});

	it('keeps icons apart so they never overlap', () => {
		const icons = iconsAroundThePin(everywhereLand);
		for (const icon of icons) {
			for (const other of icons) {
				if (other === icon) continue;
				expect(Math.hypot(icon.x - other.x, icon.y - other.y)).toBeGreaterThanOrEqual(64);
			}
		}
	});

	it('gives the same icons for the same place', () => {
		expect(iconsAroundThePin(everywhereLand)).toEqual(iconsAroundThePin(everywhereLand));
	});
});

describe('worldwideIcons', () => {
	const miamiBeach = { latitude: 25.79, longitude: -80.13 };

	it('spreads 240 icons over real coordinates, the same ones for the same place', () => {
		const icons = worldwideIcons(miamiBeach, 7);
		expect(icons).toHaveLength(240);
		expect(worldwideIcons(miamiBeach, 7)).toEqual(icons);
		for (const icon of icons) {
			expect(Math.abs(icon.latitude)).toBeLessThanOrEqual(85);
			expect(Math.abs(icon.longitude)).toBeLessThanOrEqual(180);
		}
	});

	it('puts them between 4 km (past the first view) and 12,000 km from the place', () => {
		for (const icon of worldwideIcons(miamiBeach, 7)) {
			const kilometres = kilometresBetween(miamiBeach, icon);
			expect(kilometres).toBeGreaterThan(3.99);
			expect(kilometres).toBeLessThan(12001);
		}
	});

	it('thins them out: more within 100 km than beyond 1,000 km', () => {
		const distances = worldwideIcons(miamiBeach, 7).map((icon) =>
			kilometresBetween(miamiBeach, icon)
		);
		const near = distances.filter((kilometres) => kilometres < 100).length;
		const far = distances.filter((kilometres) => kilometres > 1000).length;
		expect(near).toBeGreaterThan(far);
	});
});
