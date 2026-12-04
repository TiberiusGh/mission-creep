import { describe, expect, it } from 'vitest';
import { controllerLayoutOf, isFaceButton, newlyPressed, pressedButtons } from './gamepad';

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

describe('pressedButtons', () => {
	function buttonsPressedAt(...indexes: number[]) {
		return Array.from({ length: 17 }, (_, index) => ({ pressed: indexes.includes(index) }));
	}

	it('reads the four face buttons by position, in the standard layout', () => {
		expect(pressedButtons(buttonsPressedAt(0, 3), [])).toEqual(new Set(['bottom', 'top']));
		expect(pressedButtons(buttonsPressedAt(1, 2), [])).toEqual(new Set(['right', 'left']));
	});

	it('reads Select, which opens the cheat field', () => {
		expect(pressedButtons(buttonsPressedAt(8), [])).toEqual(new Set(['select']));
	});

	it('reads the shoulder buttons and the D-pad', () => {
		expect(pressedButtons(buttonsPressedAt(4, 5), [])).toEqual(
			new Set(['leftShoulder', 'rightShoulder'])
		);
		expect(pressedButtons(buttonsPressedAt(12, 15), [])).toEqual(new Set(['moveUp', 'moveRight']));
	});

	it('ignores the other buttons and short button lists', () => {
		expect(pressedButtons(buttonsPressedAt(9, 16), [])).toEqual(new Set());
		expect(pressedButtons([{ pressed: true }], [])).toEqual(new Set(['bottom']));
	});

	it('turns a firm push of the left stick into one direction, the stronger one', () => {
		const noButtons = buttonsPressedAt();
		expect(pressedButtons(noButtons, [0, 0.9])).toEqual(new Set(['moveDown']));
		expect(pressedButtons(noButtons, [-0.8, 0.7])).toEqual(new Set(['moveLeft']));
		expect(pressedButtons(noButtons, [0.3, -0.4])).toEqual(new Set());
	});
});

describe('isFaceButton', () => {
	it('tells the face buttons from the rest', () => {
		expect(isFaceButton('top')).toBe(true);
		expect(isFaceButton('moveUp')).toBe(false);
		expect(isFaceButton('leftShoulder')).toBe(false);
	});
});

describe('newlyPressed', () => {
	it('reports a button once, when it goes down', () => {
		expect(newlyPressed(new Set(), new Set(['bottom']))).toEqual(['bottom']);
		expect(newlyPressed(new Set(['bottom']), new Set(['bottom']))).toEqual([]);
		expect(newlyPressed(new Set(['bottom']), new Set(['bottom', 'right']))).toEqual(['right']);
	});
});
