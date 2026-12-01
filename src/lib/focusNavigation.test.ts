import { describe, expect, it } from 'vitest';
import { nextFocusIndex, type NavigableItem } from './focusNavigation';

function item(container: string, top: number, centreX: number, height = 40): NavigableItem {
	return { top, bottom: top + height, centreX, container };
}

const form: NavigableItem[] = [
	item('title', 0, 200),
	item('two-columns', 60, 100),
	item('two-columns', 60, 300),
	item('search', 120, 150),
	item('search', 120, 350),
	item('icons', 180, 30),
	item('icons', 180, 90),
	item('icons', 180, 150),
	item('icons', 230, 30),
	item('bar', 300, 80),
	item('bar', 300, 320)
];

describe('nextFocusIndex', () => {
	it('moves left and right only within a row', () => {
		expect(nextFocusIndex(form, 1, 'right')).toBe(2);
		expect(nextFocusIndex(form, 2, 'right')).toBeNull();
		expect(nextFocusIndex(form, 1, 'left')).toBeNull();
		expect(nextFocusIndex(form, 4, 'left')).toBe(3);
	});

	it('moves down to the next row, to the item nearest across', () => {
		expect(nextFocusIndex(form, 2, 'down')).toBe(4);
		expect(nextFocusIndex(form, 1, 'down')).toBe(3);
	});

	it('picks the first item of a row when two are equally near', () => {
		expect(nextFocusIndex(form, 0, 'down')).toBe(1);
	});

	it('moves up to the previous row, to the item nearest across', () => {
		expect(nextFocusIndex(form, 4, 'up')).toBe(2);
		expect(nextFocusIndex(form, 3, 'up')).toBe(1);
		expect(nextFocusIndex(form, 0, 'up')).toBeNull();
	});

	it('treats a wrapped line of the same group as its own row', () => {
		expect(nextFocusIndex(form, 6, 'down')).toBe(8);
		expect(nextFocusIndex(form, 8, 'up')).toBe(5);
		expect(nextFocusIndex(form, 7, 'right')).toBeNull();
	});

	it('reaches a pinned bar that sits on top of other rows on screen', () => {
		const pinned: NavigableItem[] = [item('field', 760, 200), item('bar', 773, 80)];
		expect(nextFocusIndex(pinned, 0, 'down')).toBe(1);
		expect(nextFocusIndex(pinned, 0, 'right')).toBeNull();
	});

	it('stops at the last row', () => {
		expect(nextFocusIndex(form, 10, 'down')).toBeNull();
	});
});
