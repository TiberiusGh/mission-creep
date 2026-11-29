import { watermarkText } from '../config';
import { formatSizes, type Mission } from '../mission/mission';
import { drawMission } from './draw';
import {
	layoutMission,
	mapSourceSize,
	type IsLand,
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

interface LoadedMap {
	image: HTMLImageElement;
	isLand: IsLand;
}

const waterBlueOverRed = 50;

let dayMap: Promise<LoadedMap> | null = null;

export async function loadMapAndFonts(mission: Mission): Promise<LoadedMap> {
	const [map] = await Promise.all([loadDayMap(), loadFontsFor(mission)]);
	await document.fonts.ready;
	return map;
}

export function paintMission(
	canvas: HTMLCanvasElement,
	mission: Mission,
	map: LoadedMap,
	portrait: ImageBitmap | null
): MissionLayout {
	const context = canvas.getContext('2d');
	if (context === null) throw new Error('This browser cannot draw on a canvas.');
	const layout = layoutMission(mission, measureWith(context), map.isLand);
	canvas.width = formatSizes[mission.format].width;
	canvas.height = formatSizes[mission.format].height;
	drawMission(context, layout, mission.accent, { map: map.image, portrait });
	return layout;
}

function loadDayMap(): Promise<LoadedMap> {
	dayMap ??= loadImage(dayMapUrl).then((image) => ({ image, isLand: landOf(image) }));
	return dayMap;
}

function landOf(image: HTMLImageElement): IsLand {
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
		watermarkText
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
