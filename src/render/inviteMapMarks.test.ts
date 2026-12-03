import { describe, expect, it } from 'vitest';
import { kilometresBetween } from '../mission/distance';
import { scatteredInviteMarks, worldwideIcons, type MarkArea } from './inviteMapMarks';

const pinZone = { x: 150, y: 200, width: 90, height: 90 };
const everywhereLand: MarkArea = {
	width: 390,
	height: 470,
	keepOut: [pinZone],
	isLand: () => true,
	seed: 42
};

function allMarks(area: MarkArea) {
	const { icons, squares } = scatteredInviteMarks(area);
	return [...icons, ...squares];
}

describe('scatteredInviteMarks', () => {
	it('places icons and squares inside the map', () => {
		const { icons, squares } = scatteredInviteMarks(everywhereLand);
		expect(icons.length).toBeGreaterThanOrEqual(6);
		expect(squares.length).toBeGreaterThanOrEqual(20);
		for (const mark of [...icons, ...squares]) {
			expect(mark.x).toBeGreaterThan(0);
			expect(mark.x).toBeLessThan(390);
			expect(mark.y).toBeGreaterThan(0);
			expect(mark.y).toBeLessThan(470);
		}
	});

	it('keeps clear of the pin', () => {
		for (const mark of allMarks(everywhereLand)) {
			const insidePinZone =
				mark.x > pinZone.x &&
				mark.x < pinZone.x + pinZone.width &&
				mark.y > pinZone.y &&
				mark.y < pinZone.y + pinZone.height;
			expect(insidePinZone).toBe(false);
		}
	});

	it('puts nothing on water', () => {
		const westIsSea = { ...everywhereLand, isLand: (x: number) => x > 195 };
		const marks = allMarks(westIsSea);
		expect(marks.length).toBeGreaterThan(0);
		for (const mark of marks) expect(mark.x).toBeGreaterThan(195);
	});

	it('places nothing when the whole view is water', () => {
		expect(allMarks({ ...everywhereLand, isLand: () => false })).toEqual([]);
	});

	it('keeps icons apart so they never overlap', () => {
		const { icons } = scatteredInviteMarks(everywhereLand);
		for (const icon of icons) {
			for (const other of icons) {
				if (other === icon) continue;
				expect(Math.hypot(icon.x - other.x, icon.y - other.y)).toBeGreaterThanOrEqual(64);
			}
		}
	});

	it('gives the same marks for the same place', () => {
		expect(scatteredInviteMarks(everywhereLand)).toEqual(scatteredInviteMarks(everywhereLand));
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

	it('puts them between half a kilometre and 12,000 km from the place', () => {
		for (const icon of worldwideIcons(miamiBeach, 7)) {
			const kilometres = kilometresBetween(miamiBeach, icon);
			expect(kilometres).toBeGreaterThan(0.49);
			expect(kilometres).toBeLessThan(12001);
		}
	});

	it('thins them out: far more within 100 km than beyond 1,000 km', () => {
		const distances = worldwideIcons(miamiBeach, 7).map((icon) =>
			kilometresBetween(miamiBeach, icon)
		);
		const near = distances.filter((kilometres) => kilometres < 100).length;
		const far = distances.filter((kilometres) => kilometres > 1000).length;
		expect(near).toBeGreaterThan(far * 1.5);
	});
});
