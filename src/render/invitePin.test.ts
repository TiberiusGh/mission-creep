import { describe, expect, it } from 'vitest';
import {
	boxAround,
	fitsInside,
	invitePinPosition,
	paddingThatPlacesPin,
	storyMatchingView
} from './invitePin';

describe('paddingThatPlacesPin', () => {
	it.each([390, 560])('centres a %i px wide map on the pin position', (side) => {
		const padding = paddingThatPlacesPin(side, side);
		const centreX = padding.left + (side - padding.left - padding.right) / 2;
		const centreY = padding.top + (side - padding.top - padding.bottom) / 2;
		expect(centreX).toBeCloseTo(side * invitePinPosition.x);
		expect(centreY).toBeCloseTo(side * invitePinPosition.y);
	});
});

describe('fitsInside', () => {
	const screen = { left: 0, top: 52, right: 390, bottom: 844 };

	it('accepts content that keeps the margin on every side', () => {
		expect(fitsInside({ left: 80, top: 300, right: 380, bottom: 460 }, screen, 8)).toBe(true);
	});

	it('rejects content that runs off any side or into the margin', () => {
		expect(fitsInside({ left: 200, top: 300, right: 520, bottom: 460 }, screen, 8)).toBe(false);
		expect(fitsInside({ left: -40, top: 300, right: 260, bottom: 460 }, screen, 8)).toBe(false);
		expect(fitsInside({ left: 80, top: 20, right: 380, bottom: 180 }, screen, 8)).toBe(false);
		expect(fitsInside({ left: 80, top: 300, right: 386, bottom: 460 }, screen, 8)).toBe(false);
	});
});

describe('boxAround', () => {
	it('covers both the pin and the card', () => {
		const pin = { left: 77, top: 372, right: 133, bottom: 428 };
		const card = { left: 139, top: 326, right: 382, bottom: 473 };
		expect(boxAround(pin, card)).toEqual({ left: 77, top: 326, right: 382, bottom: 473 });
	});
});

describe('storyMatchingView', () => {
	it('shows the Story as it is when the screen is as wide as its drawing frame', () => {
		expect(storyMatchingView(460, 460, 14.2)).toEqual({ zoom: 14.2, cardScale: 1 });
	});

	it('zooms out and shrinks the card on a narrower phone, like the Story shown full width', () => {
		const view = storyMatchingView(390, 460, 14.2);
		expect(view.cardScale).toBeCloseTo(390 / 460);
		expect(view.zoom).toBeCloseTo(14.2 + Math.log2(390 / 460));
	});

	it('keeps the Story scale on screens wider than the frame', () => {
		expect(storyMatchingView(1280, 460, 14.2)).toEqual({ zoom: 14.2, cardScale: 1 });
	});
});
