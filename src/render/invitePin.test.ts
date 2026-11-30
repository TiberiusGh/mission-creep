import { describe, expect, it } from 'vitest';
import { invitePinPosition, paddingThatPlacesPin } from './invitePin';

describe('paddingThatPlacesPin', () => {
	it.each([390, 560])('centres a %i px square map on the pin position', (side) => {
		const padding = paddingThatPlacesPin(side, side);
		const centreX = padding.left + (side - padding.left - padding.right) / 2;
		const centreY = padding.top + (side - padding.top - padding.bottom) / 2;
		expect(centreX).toBeCloseTo(side * invitePinPosition.x);
		expect(centreY).toBeCloseTo(side * invitePinPosition.y);
	});
});
