export const invitePinPosition = { x: 0.27, y: 0.44 };

export interface MapPadding {
	top: number;
	right: number;
	bottom: number;
	left: number;
}

export function paddingThatPlacesPin(width: number, height: number): MapPadding {
	return {
		top: 0,
		right: width * (1 - 2 * invitePinPosition.x),
		bottom: height * (1 - 2 * invitePinPosition.y),
		left: 0
	};
}
