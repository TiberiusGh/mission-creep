import { watermarkText } from '../config';
import { formatSizes, type Mission, type MissionFormat } from '../mission/mission';
import type { Place } from '../mission/places';
import { drawMission } from './draw';
import {
	layoutMission,
	mapPlacement,
	mapSourceSize,
	type IsLand,
	type MapFacts,
	type MapPlaceName,
	type MeasureText,
	type MissionLayout
} from './layout';
import dayMapUrl from './maps/day.svg?no-inline';

const fontsUsed = [
	'700 16px "Barlow Condensed"',
	'600 16px "Barlow Condensed"',
	'500 16px Inter',
	'400 16px Inter'
];

export interface LoadedMap {
	image: CanvasImageSource;
	facts: MapFacts;
}

export interface MapAndFonts {
	map: LoadedMap;
	realMapFailed: boolean;
}

const waterBlueOverRed = 50;
const realMapCredit = '© OpenStreetMap contributors';
const drawnMapPlaceNames: MapPlaceName[] = [
	{ text: 'OLD TOWN', x: 230, y: 335 },
	{ text: 'THE MARINA', x: 455, y: 560 }
];

let drawnMap: Promise<LoadedMap> | null = null;
const realMaps = new Map<string, Promise<LoadedMap>>();

export async function loadMapAndFonts(mission: Mission): Promise<MapAndFonts> {
	const [mapAndFonts] = await Promise.all([loadMap(mission), loadFontsFor(mission)]);
	await document.fonts.ready;
	return mapAndFonts;
}

export function paintMission(
	canvas: HTMLCanvasElement,
	mission: Mission,
	map: LoadedMap,
	portrait: ImageBitmap | null
): MissionLayout {
	const context = canvas.getContext('2d');
	if (context === null) throw new Error('This browser cannot draw on a canvas.');
	const layout = layoutMission(mission, measureWith(context), map.facts);
	canvas.width = formatSizes[mission.format].width;
	canvas.height = formatSizes[mission.format].height;
	drawMission(context, layout, mission.accent, { map: map.image, portrait });
	return layout;
}

async function loadMap(mission: Mission): Promise<MapAndFonts> {
	if (mission.place === null) return { map: await loadDrawnMap(), realMapFailed: false };
	try {
		return { map: await loadRealMap(mission.place, mission.format), realMapFailed: false };
	} catch {
		return { map: await loadDrawnMap(), realMapFailed: true };
	}
}

function loadDrawnMap(): Promise<LoadedMap> {
	drawnMap ??= loadImage(dayMapUrl).then((image) => ({
		image,
		facts: { isLand: landOf(image), placeNames: drawnMapPlaceNames, credit: null }
	}));
	return drawnMap;
}

function loadRealMap(place: Place, format: MissionFormat): Promise<LoadedMap> {
	const key = `${place.latitude},${place.longitude},${format}`;
	const cached = realMaps.get(key);
	if (cached !== undefined) return cached;
	const loading = import('./realMap')
		.then(({ renderRealMap }) => renderRealMap(place, mapPlacement(format)))
		.then((image) => ({
			image,
			facts: { isLand: landOf(image), placeNames: [], credit: realMapCredit }
		}));
	loading.catch(() => realMaps.delete(key));
	realMaps.set(key, loading);
	return loading;
}

function landOf(image: CanvasImageSource): IsLand {
	const canvas = document.createElement('canvas');
	canvas.width = mapSourceSize;
	canvas.height = mapSourceSize;
	const context = canvas.getContext('2d', { willReadFrequently: true });
	if (context === null) throw new Error('This browser cannot draw on a canvas.');
	context.drawImage(image, 0, 0, mapSourceSize, mapSourceSize);
	const pixels = context.getImageData(0, 0, mapSourceSize, mapSourceSize).data;
	return (mapX, mapY) => {
		const x = Math.min(mapSourceSize - 1, Math.max(0, Math.round(mapX)));
		const y = Math.min(mapSourceSize - 1, Math.max(0, Math.round(mapY)));
		const index = (y * mapSourceSize + x) * 4;
		const red = pixels[index];
		const blue = pixels[index + 2];
		return blue - red < waterBlueOverRed;
	};
}

async function loadImage(url: string): Promise<HTMLImageElement> {
	const image = new Image();
	image.src = url;
	await image.decode();
	return image;
}

function loadFontsFor(mission: Mission) {
	const textOnImage = [
		mission.title.toUpperCase(),
		mission.tagLine,
		mission.briefing,
		mission.pinInitials,
		mission.pinLabel,
		watermarkText,
		realMapCredit
	].join(' ');
	return Promise.all(fontsUsed.map((font) => document.fonts.load(font, textOnImage)));
}

function measureWith(context: CanvasRenderingContext2D): MeasureText {
	return (text, style) => {
		context.font = style.font;
		context.letterSpacing = `${style.letterSpacing}px`;
		return context.measureText(text).width;
	};
}
