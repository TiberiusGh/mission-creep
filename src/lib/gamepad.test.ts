import { describe, expect, it } from 'vitest';
import { controllerLayoutOf, newlyPressed, pressedFaceButtons } from './gamepad';

describe('controllerLayoutOf', () => {
	it.each([
		['Xbox 360 Controller (XInput STANDARD GAMEPAD)', 'xbox'],
		['Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', 'xbox'],
		['045e-0b13-Xbox Wireless Controller', 'xbox'],
		['Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)', 'nintendo'],
		['057e-2009-Pro Controller', 'nintendo'],
		['DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', 'playstation'],
		['054c-09cc-Wireless Controller', 'playstation'],
		['Logitech Dual Action (STANDARD GAMEPAD Vendor: 046d Product: c216)', 'playstation']
	] as const)('recognises %s as %s', (id, layout) => {
		expect(controllerLayoutOf(id)).toBe(layout);
	});
});

describe('pressedFaceButtons', () => {
	function buttonsPressedAt(...indexes: number[]) {
		return Array.from({ length: 17 }, (_, index) => ({ pressed: indexes.includes(index) }));
	}

	it('reads the four face buttons by position, in the standard layout', () => {
		expect(pressedFaceButtons(buttonsPressedAt(0, 3))).toEqual(new Set(['bottom', 'top']));
		expect(pressedFaceButtons(buttonsPressedAt(1, 2))).toEqual(new Set(['right', 'left']));
	});

	it('ignores the other buttons and short button lists', () => {
		expect(pressedFaceButtons(buttonsPressedAt(9, 12))).toEqual(new Set());
		expect(pressedFaceButtons([{ pressed: true }])).toEqual(new Set(['bottom']));
	});
});

describe('newlyPressed', () => {
	it('reports a button once, when it goes down', () => {
		expect(newlyPressed(new Set(), new Set(['bottom']))).toEqual(['bottom']);
		expect(newlyPressed(new Set(['bottom']), new Set(['bottom']))).toEqual([]);
		expect(newlyPressed(new Set(['bottom']), new Set(['bottom', 'right']))).toEqual(['right']);
	});
});
