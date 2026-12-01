export function stripImageTop(imageHeight: number, pinHeight: number, stripHeight: number): number {
	if (imageHeight <= stripHeight) return (stripHeight - imageHeight) / 2;
	const centredOnPin = stripHeight / 2 - pinHeight;
	const lowestTop = stripHeight - imageHeight;
	return Math.min(0, Math.max(lowestTop, centredOnPin));
}

export function partlyHiddenStripImageTop(
	imageHeight: number,
	pinHeight: number,
	stripHeight: number,
	visibleHeight: number
): number {
	const hiddenAbove = stripHeight - visibleHeight;
	return hiddenAbove + stripImageTop(imageHeight, pinHeight, visibleHeight);
}
