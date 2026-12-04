import { watermarkText } from '../config';
import { formatSizes, type MapTheme, type Mission, type MissionFormat } from '../mission/mission';
import type { Place } from '../mission/places';
import { drawMission, type HudIcons } from './draw';
import bankIconUrl from './hud/app-buckme.png';
import cashIconUrl from './hud/pocket-cash.png';
import starIconUrl from './hud/wanted-stars-hollow.png';
import {
	layoutLinkPreview,
	layoutMission,
	layoutView,
	linkPreviewMapPlacement,
	linkPreviewSize,
	mapPlacement,
	mapSourceSize,
	type DrawingFrame,
	type IsLand,
	type MapFacts,
	type MapPlaceName,
	type MeasureText,
	type MissionLayout
} from './layout';
import dayMapUrl from './maps/day.svg?no-inline';
import nightMapUrl from './maps/night.svg?no-inline';
import { isWaterColour } from './water';

const fontsUsed = [
	'700 16px "Barlow Condensed"',
	'600 16px "Barlow Condensed"',
	'500 16px Inter',
	'400 16px Inter'
];

export interface CapturedView {
	map: HTMLCanvasElement;
	frame: DrawingFrame;
	scale: number;
}

interface LoadedMap {
	image: CanvasImageSource;
	facts: MapFacts;
}

interface DrawingAssets {
	map: LoadedMap;
	hudIcons: HudIcons | null;
}

interface LoadedAssets extends DrawingAssets {
	realMapFailed: boolean;
}

const realMapCredit = 'OpenFreeMap © OpenMapTiles © OpenStreetMap contributors';
const drawnMapPlaceNames: MapPlaceName[] = [
	{ text: 'OLD TOWN', x: 230, y: 335 },
	{ text: 'THE MARINA', x: 455, y: 560 }
];

const drawnMapUrls: Record<MapTheme, string> = { day: dayMapUrl, night: nightMapUrl };
const drawnMapPlaceNameColors: Record<MapTheme, string> = { day: '#5B6475', night: '#9AA3C7' };

const drawnMaps = new Map<MapTheme, Promise<LoadedMap>>();
const realMaps = new Map<string, Promise<LoadedMap>>();
let hudIconLoading: Promise<HudIcons> | null = null;

export async function loadDrawingAssets(mission: Mission): Promise<LoadedAssets> {
	const [loadedMap, hudIcons] = await Promise.all([
		loadMap(mission),
		hudIconsFor(mission),
		loadFontsFor(mission)
	]);
	await document.fonts.ready;
	return { ...loadedMap, hudIcons };
}

export function paintMission(
	canvas: HTMLCanvasElement,
	mission: Mission,
	assets: DrawingAssets,
	portrait: ImageBitmap | null
): MissionLayout {
	const context = canvas.getContext('2d');
	if (context === null) throw new Error('This browser cannot draw on a canvas.');
	const layout = layoutMission(mission, measureWith(context), assets.map.facts);
	canvas.width = formatSizes[mission.format].width;
	canvas.height = formatSizes[mission.format].height;
	drawMission(context, layout, mission.accent, {
		map: assets.map.image,
		portrait,
		hudIcons: assets.hudIcons
	});
	return layout;
}

export async function paintCapturedView(
	canvas: HTMLCanvasElement,
	mission: Mission,
	view: CapturedView,
	portrait: ImageBitmap | null
): Promise<void> {
	const [hudIcons] = await Promise.all([hudIconsFor(mission), loadFontsFor(mission)]);
	await document.fonts.ready;
	const context = canvas.getContext('2d');
	if (context === null) throw new Error('This browser cannot draw on a canvas.');
	canvas.width = view.map.width;
	canvas.height = view.map.height;
	const layout = layoutView(mission, view.frame, view.scale, measureWith(context), realMapCredit);
	drawMission(context, layout, mission.accent, { map: view.map, portrait, hudIcons });
}

export async function paintLinkPreview(
	canvas: HTMLCanvasElement,
	mission: Mission,
	place: Place,
	portrait: ImageBitmap | null
): Promise<void> {
	const { renderRealMap } = await import('./realMap');
	const [image, hudIcons] = await Promise.all([
		renderRealMap(place, linkPreviewMapPlacement(), mission.mapTheme),
		hudIconsFor(mission),
		loadFontsFor(mission)
	]);
	await document.fonts.ready;
	const context = canvas.getContext('2d');
	if (context === null) throw new Error('This browser cannot draw on a canvas.');
	const facts = realMapFacts(image, mission.mapTheme);
	const layout = layoutLinkPreview(mission, measureWith(context), facts);
	canvas.width = linkPreviewSize.width;
	canvas.height = linkPreviewSize.height;
	drawMission(context, layout, mission.accent, { map: image, portrait, hudIcons });
}

function hudIconsFor(mission: Mission): Promise<HudIcons | null> {
	if (mission.cheat === null) return Promise.resolve(null);
	hudIconLoading ??= loadHudIcons();
	return hudIconLoading;
}

async function loadHudIcons(): Promise<HudIcons> {
	const [bank, cash, star] = await Promise.all([
		loadImage(bankIconUrl),
		loadImage(cashIconUrl),
		loadImage(starIconUrl)
	]);
	return { bank, cash, star };
}

async function loadMap(mission: Mission): Promise<{ map: LoadedMap; realMapFailed: boolean }> {
	const theme = mission.mapTheme;
	if (mission.place === null) return { map: await loadDrawnMap(theme), realMapFailed: false };
	try {
		return { map: await loadRealMap(mission.place, mission.format, theme), realMapFailed: false };
	} catch {
		return { map: await loadDrawnMap(theme), realMapFailed: true };
	}
}

function loadDrawnMap(theme: MapTheme): Promise<LoadedMap> {
	const cached = drawnMaps.get(theme);
	if (cached !== undefined) return cached;
	const loading = loadImage(drawnMapUrls[theme]).then((image) => ({
		image,
		facts: {
			isLand: landOf(image),
			placeNames: drawnMapPlaceNames,
			placeNameColor: drawnMapPlaceNameColors[theme],
			credit: null
		}
	}));
	drawnMaps.set(theme, loading);
	return loading;
}

function loadRealMap(place: Place, format: MissionFormat, theme: MapTheme): Promise<LoadedMap> {
	const key = `${place.latitude},${place.longitude},${format},${theme}`;
	const cached = realMaps.get(key);
	if (cached !== undefined) return cached;
	const loading = import('./realMap')
		.then(({ renderRealMap }) => renderRealMap(place, mapPlacement(format), theme))
		.then((image) => ({ image, facts: realMapFacts(image, theme) }));
	loading.catch(() => realMaps.delete(key));
	realMaps.set(key, loading);
	return loading;
}

function realMapFacts(image: CanvasImageSource, theme: MapTheme): MapFacts {
	return {
		isLand: landOf(image),
		placeNames: [],
		placeNameColor: drawnMapPlaceNameColors[theme],
		credit: realMapCredit
	};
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
		return !isWaterColour(pixels[index], pixels[index + 2]);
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
		realMapCredit,
		'$67 000 $4 200'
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
