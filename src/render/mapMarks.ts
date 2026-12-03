import type { Place } from '../mission/places';
import type { IconName } from './icons';
import type { Rectangle } from './layout';

export interface PlacedIcon {
	x: number;
	y: number;
	name: IconName;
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
	pin: { x: number; y: number };
	keepOut: Rectangle[];
	isLand: (x: number, y: number) => boolean;
	seed: number;
}

export const inviteMapIconSize = 26;

export const mapIconColors = {
	yellow: '#F6D278',
	teal: '#5CC8B8',
	lavender: '#C6A2F0',
	green: '#B8E0B8',
	pink: '#F078A8'
};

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
const iconsAroundThePinCount = 5;
const nearestToThePin = 60;
const furthestFromThePin = 180;
const iconSpacing = 64;
const attemptsPerIcon = 25;
const edgeMargin = 14;
const worldwideIconCount = 240;
const nearestKilometres = 4;
const seedWithoutAPlace = 11;
const furthestKilometres = 12000;
const earthRadiusKilometres = 6371;
const furthestLatitude = 85;

export function seededRandom(seed: number): () => number {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
	};
}

export function seedFor(place: Place | null): number {
	if (place === null) return seedWithoutAPlace;
	return Math.round(place.latitude * 10000) ^ Math.round(place.longitude * 10000);
}

export function iconsAroundThePin(area: MarkArea): PlacedIcon[] {
	const random = seededRandom(area.seed);
	const icons: PlacedIcon[] = [];
	for (const kind of shuffled(iconKinds, random).slice(0, iconsAroundThePinCount)) {
		for (let attempt = 0; attempt < attemptsPerIcon; attempt++) {
			const spot = spotNearThePin(area, random);
			const farFromOthers = icons.every((icon) => distanceBetween(icon, spot) >= iconSpacing);
			if (farFromOthers && isInside(spot, area) && isFreeLand(spot, inviteMapIconSize, area)) {
				icons.push({ ...spot, ...kind });
				break;
			}
		}
	}
	return icons;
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

function shuffled<Item>(items: Item[], random: () => number): Item[] {
	const copy = [...items];
	for (let index = copy.length - 1; index > 0; index--) {
		const other = Math.floor(random() * (index + 1));
		[copy[index], copy[other]] = [copy[other], copy[index]];
	}
	return copy;
}

function spotNearThePin(area: MarkArea, random: () => number): { x: number; y: number } {
	const angle = random() * 2 * Math.PI;
	const distance = nearestToThePin + random() * (furthestFromThePin - nearestToThePin);
	return { x: area.pin.x + Math.cos(angle) * distance, y: area.pin.y + Math.sin(angle) * distance };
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
