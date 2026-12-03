export const invitePinPosition = { x: 0.27, y: 0.44 };

interface StoryMatchingView {
	zoom: number;
	cardScale: number;
}

export function storyMatchingView(
	screenWidth: number,
	storyWidth: number,
	storyZoom: number
): StoryMatchingView {
	const cardScale = Math.min(1, screenWidth / storyWidth);
	return { zoom: storyZoom + Math.log2(cardScale), cardScale };
}

interface MapPadding {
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

interface Box {
	left: number;
	top: number;
	right: number;
	bottom: number;
}

export function boxAround(first: Box, second: Box): Box {
	return {
		left: Math.min(first.left, second.left),
		top: Math.min(first.top, second.top),
		right: Math.max(first.right, second.right),
		bottom: Math.max(first.bottom, second.bottom)
	};
}

export function fitsInside(content: Box, area: Box, margin: number): boolean {
	return (
		content.left >= area.left + margin &&
		content.top >= area.top + margin &&
		content.right <= area.right - margin &&
		content.bottom <= area.bottom - margin
	);
}
