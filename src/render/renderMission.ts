import { watermarkText } from '../config';
import { formatSizes, type Mission } from '../mission/mission';
import { drawMission } from './draw';
import { layoutMission, type MeasureText, type MissionLayout } from './layout';
import dayMapUrl from './maps/day.svg?no-inline';

const fontsUsed = [
	'700 16px "Barlow Condensed"',
	'600 16px "Barlow Condensed"',
	'500 16px Inter',
	'400 16px Inter'
];

let dayMap: Promise<HTMLImageElement> | null = null;

export async function loadMapAndFonts(mission: Mission): Promise<HTMLImageElement> {
	const [map] = await Promise.all([loadDayMap(), loadFontsFor(mission)]);
	return map;
}

export function paintMission(
	canvas: HTMLCanvasElement,
	mission: Mission,
	map: HTMLImageElement,
	portrait: ImageBitmap | null
): MissionLayout {
	const context = canvas.getContext('2d');
	if (context === null) throw new Error('This browser cannot draw on a canvas.');
	const layout = layoutMission(mission, measureWith(context));
	canvas.width = formatSizes[mission.format].width;
	canvas.height = formatSizes[mission.format].height;
	drawMission(context, layout, mission.accent, { map, portrait });
	return layout;
}

function loadDayMap(): Promise<HTMLImageElement> {
	dayMap ??= loadImage(dayMapUrl);
	return dayMap;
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
		mission.pinLabel.toUpperCase(),
		watermarkText,
		'NEW MISSION OLD TOWN THE MARINA'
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
