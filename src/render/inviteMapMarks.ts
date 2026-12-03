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

export interface WorldIcon {
	latitude: number;
	longitude: number;
	name: IconName;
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
const inviteMapSquareSize = 6;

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
const worldwideIconCount = 240;
const nearestKilometres = 0.5;
const furthestKilometres = 12000;
const earthRadiusKilometres = 6371;
const furthestLatitude = 85;

export function scatteredInviteMarks(area: MarkArea): {
	icons: InviteMapIcon[];
	squares: InviteMapSquare[];
} {
	const random = seededRandom(area.seed);
	const icons = placedIcons(area, random);
	const squares = placedSquares(area, icons, random);
	return { icons, squares };
}

export function worldwideIcons(
	centre: { latitude: number; longitude: number },
	seed: number
): WorldIcon[] {
	const random = seededRandom(seed);
	return Array.from({ length: worldwideIconCount }, () => {
		const kind = iconKinds[Math.floor(random() * iconKinds.length)];
		const kilometres = thinningOutDistance(random());
		const bearing = random() * 2 * Math.PI;
		return { ...pointAt(centre, kilometres, bearing), ...kind };
	});
}

function thinningOutDistance(roll: number): number {
	// Spread evenly on a log scale: as many icons between 1 and 10 km as between 100 and 1,000 km.
	return nearestKilometres * (furthestKilometres / nearestKilometres) ** roll;
}

function pointAt(
	from: { latitude: number; longitude: number },
	kilometres: number,
	bearing: number
): { latitude: number; longitude: number } {
	const angle = kilometres / earthRadiusKilometres;
	const fromLatitude = radians(from.latitude);
	const latitude = Math.asin(
		Math.sin(fromLatitude) * Math.cos(angle) +
			Math.cos(fromLatitude) * Math.sin(angle) * Math.cos(bearing)
	);
	const longitude =
		radians(from.longitude) +
		Math.atan2(
			Math.sin(bearing) * Math.sin(angle) * Math.cos(fromLatitude),
			Math.cos(angle) - Math.sin(fromLatitude) * Math.sin(latitude)
		);
	return {
		latitude: Math.max(-furthestLatitude, Math.min(furthestLatitude, degrees(latitude))),
		longitude: wrappedLongitude(degrees(longitude))
	};
}

function wrappedLongitude(longitude: number): number {
	return ((((longitude + 180) % 360) + 360) % 360) - 180;
}

function radians(degreesValue: number): number {
	return (degreesValue * Math.PI) / 180;
}

function degrees(radiansValue: number): number {
	return (radiansValue * 180) / Math.PI;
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
