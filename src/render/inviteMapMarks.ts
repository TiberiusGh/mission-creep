import type { IconName } from './icons';
import { mapIconColors, seededRandom, squareColour, type Rectangle } from './layout';

export interface InviteMapIcon {
	x: number;
	y: number;
	name: IconName;
	color: string;
}

export interface InviteMapSquare {
	x: number;
	y: number;
	color: string;
}

export interface MarkArea {
	width: number;
	height: number;
	keepOut: Rectangle[];
	isLand: (x: number, y: number) => boolean;
	seed: number;
}

export const inviteMapIconSize = 26;
export const inviteMapSquareSize = 6;

const iconKinds: { name: IconName; color: string }[] = [
	{ name: 'food', color: mapIconColors.yellow },
	{ name: 'car', color: mapIconColors.lavender },
	{ name: 'shop', color: mapIconColors.yellow },
	{ name: 'gym', color: mapIconColors.teal },
	{ name: 'food', color: mapIconColors.pink },
	{ name: 'cash', color: mapIconColors.green },
	{ name: 'clothes', color: mapIconColors.teal },
	{ name: 'coffee', color: mapIconColors.yellow },
	{ name: 'wrench', color: mapIconColors.lavender }
];
const iconSpacing = 64;
const attemptsPerIcon = 25;
const squareAttempts = 44;
const pairedSquareChance = 0.3;
const edgeMargin = 14;

export function scatteredInviteMarks(area: MarkArea): {
	icons: InviteMapIcon[];
	squares: InviteMapSquare[];
} {
	const random = seededRandom(area.seed);
	const icons = placedIcons(area, random);
	const squares = placedSquares(area, icons, random);
	return { icons, squares };
}

function placedIcons(area: MarkArea, random: () => number): InviteMapIcon[] {
	const icons: InviteMapIcon[] = [];
	for (const kind of iconKinds) {
		for (let attempt = 0; attempt < attemptsPerIcon; attempt++) {
			const spot = randomSpot(area, random);
			const farFromOthers = icons.every((icon) => distanceBetween(icon, spot) >= iconSpacing);
			if (farFromOthers && isFreeLand(spot, inviteMapIconSize, area)) {
				icons.push({ ...spot, ...kind });
				break;
			}
		}
	}
	return icons;
}

function placedSquares(
	area: MarkArea,
	icons: InviteMapIcon[],
	random: () => number
): InviteMapSquare[] {
	const candidates: InviteMapSquare[] = [];
	for (let attempt = 0; attempt < squareAttempts; attempt++) {
		const spot = randomSpot(area, random);
		candidates.push({ ...spot, color: squareColour(random()) });
		if (random() < pairedSquareChance) {
			const neighbour = { x: spot.x + 8, y: spot.y + (random() - 0.5) * 7 };
			candidates.push({ ...neighbour, color: squareColour(random()) });
		}
	}
	return candidates.filter(
		(square) =>
			isInside(square, area) &&
			isFreeLand(square, inviteMapSquareSize, area) &&
			icons.every((icon) => distanceBetween(icon, square) >= inviteMapIconSize)
	);
}

function randomSpot(area: MarkArea, random: () => number): { x: number; y: number } {
	return {
		x: edgeMargin + random() * (area.width - 2 * edgeMargin),
		y: edgeMargin + random() * (area.height - 2 * edgeMargin)
	};
}

function isFreeLand(spot: { x: number; y: number }, size: number, area: MarkArea): boolean {
	const half = size / 2;
	const footprint = { x: spot.x - half, y: spot.y - half, width: size, height: size };
	if (area.keepOut.some((zone) => overlaps(footprint, zone))) return false;
	return [
		[spot.x, spot.y],
		[spot.x - half, spot.y - half],
		[spot.x + half, spot.y - half],
		[spot.x - half, spot.y + half],
		[spot.x + half, spot.y + half]
	].every(([x, y]) => area.isLand(x, y));
}

function isInside(spot: { x: number; y: number }, area: MarkArea): boolean {
	return (
		spot.x >= edgeMargin &&
		spot.y >= edgeMargin &&
		spot.x <= area.width - edgeMargin &&
		spot.y <= area.height - edgeMargin
	);
}

function overlaps(first: Rectangle, second: Rectangle): boolean {
	return (
		first.x < second.x + second.width &&
		second.x < first.x + first.width &&
		first.y < second.y + second.height &&
		second.y < first.y + first.height
	);
}

function distanceBetween(first: { x: number; y: number }, second: { x: number; y: number }) {
	return Math.hypot(first.x - second.x, first.y - second.y);
}
