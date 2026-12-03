import { watermarkText } from '../config';
import { textColorOnAccent } from '../lib/contrast';
import { wrapText } from '../lib/wrapText';
import { formatSizes, type Mission, type MissionFormat } from '../mission/mission';
import { iconGridSize, markerBadgeBodyCentreY, type IconName } from './icons';

export interface TextStyle {
	font: string;
	letterSpacing: number;
	color: string;
}

export type MeasureText = (text: string, style: TextStyle) => number;

export type IsLand = (mapX: number, mapY: number) => boolean;

export interface MapPlaceName {
	text: string;
	x: number;
	y: number;
}

export interface MapFacts {
	isLand: IsLand;
	placeNames: MapPlaceName[];
	placeNameColor: string;
	credit: string | null;
}

export interface MapPlacement {
	map: Rectangle;
	pinX: number;
	pinY: number;
	scale: number;
}

export interface Rectangle {
	x: number;
	y: number;
	width: number;
	height: number;
}

interface TextLine {
	text: string;
	x: number;
	y: number;
}

export interface TextBlock {
	style: TextStyle;
	align: 'left' | 'center';
	baseline: 'middle' | 'alphabetic';
	lines: TextLine[];
}

export type Mark =
	| { kind: 'initials'; text: TextBlock }
	| { kind: 'icon'; name: IconName; area: Rectangle; color: string };

export interface PinLayout {
	x: number;
	y: number;
	radius: number;
	tipY: number;
	ringRadius: number;
	mark: Mark;
	label: TextBlock;
}

export interface InfoBoxLayout {
	box: Rectangle;
	radius: number;
	barHeight: number;
	portrait: Rectangle;
	portraitRadius: number;
	portraitMark: Mark;
	title: TextBlock;
	tagLine: { icon: Rectangle; iconName: IconName; text: TextBlock } | null;
	briefing: TextBlock;
}

export interface MapIcon {
	name: IconName;
	badge: Rectangle;
	glyph: Rectangle;
	badgeColor: string;
	glyphColor: string;
}

export interface MapDot {
	area: Rectangle;
	color: string;
}

export interface MissionLayout {
	width: number;
	height: number;
	scale: number;
	map: Rectangle;
	mapLabels: TextBlock;
	mapDots: MapDot[];
	mapIcons: MapIcon[];
	pin: PinLayout;
	infoBox: InfoBoxLayout;
	watermark: { box: Rectangle; radius: number; text: TextBlock };
}

export interface DrawingFrame {
	width: number;
	height: number;
	pinX: number;
	pinY: number;
}

const formatFrames: Record<MissionFormat, DrawingFrame> = {
	story: { width: 459, height: 816, pinX: 57, pinY: 383 },
	post: { width: 644, height: 644, pinX: 173, pinY: 311 },
	wide: { width: 736, height: 414, pinX: 230, pinY: 195 }
};

const pinRadius = 14;
const pinRingRadius = pinRadius + 5;
const cardGapFromPin = 12;
const cardEdgeMargin = 12;
const maxCardWidth = 300;
const watermarkMargin = 4;
const watermarkHeight = 14;
const watermarkClearance = watermarkMargin + watermarkHeight + 8;

export const mapSourceSize = 800;

const mapIconSize = 24;
export const mapIconColors = {
	yellow: '#F6D278',
	teal: '#5CC8B8',
	lavender: '#C6A2F0',
	green: '#B8E0B8',
	pink: '#F078A8'
};
const mapDotSize = 5;
const mapDotColors = { peach: '#F7D3C8', green: '#5CC46C', blue: '#94ABE6' };
const scatteredSquareCount = 34;
const scatterSeeds: Record<MissionFormat, number> = { story: 11, post: 23, wide: 37 };
const scatterMargin = 6;
const occupiedPadding = 3;

export interface MapIconSpot {
	name: IconName;
	x: number;
	y: number;
	color: string;
}

const mapIconSpots: Record<MissionFormat, MapIconSpot[]> = {
	story: [
		{ name: 'food', x: 46, y: 69, color: mapIconColors.yellow },
		{ name: 'car', x: 173, y: 138, color: mapIconColors.lavender },
		{ name: 'shop', x: 345, y: 81, color: mapIconColors.yellow },
		{ name: 'gym', x: 46, y: 218, color: mapIconColors.teal },
		{ name: 'gym', x: 265, y: 184, color: mapIconColors.green },
		{ name: 'food', x: 368, y: 184, color: mapIconColors.pink },
		{ name: 'cash', x: 69, y: 541, color: mapIconColors.green },
		{ name: 'clothes', x: 173, y: 598, color: mapIconColors.teal },
		{ name: 'coffee', x: 345, y: 575, color: mapIconColors.yellow },
		{ name: 'wrench', x: 46, y: 690, color: mapIconColors.lavender }
	],
	post: [
		{ name: 'food', x: 46, y: 46, color: mapIconColors.yellow },
		{ name: 'car', x: 230, y: 69, color: mapIconColors.lavender },
		{ name: 'shop', x: 460, y: 57, color: mapIconColors.yellow },
		{ name: 'gym', x: 414, y: 161, color: mapIconColors.green },
		{ name: 'gym', x: 57, y: 195, color: mapIconColors.teal },
		{ name: 'food', x: 150, y: 230, color: mapIconColors.pink },
		{ name: 'cash', x: 69, y: 460, color: mapIconColors.green },
		{ name: 'clothes', x: 230, y: 541, color: mapIconColors.teal },
		{ name: 'coffee', x: 379, y: 552, color: mapIconColors.yellow },
		{ name: 'wrench', x: 46, y: 598, color: mapIconColors.lavender }
	],
	wide: [
		{ name: 'food', x: 46, y: 46, color: mapIconColors.yellow },
		{ name: 'car', x: 144, y: 67, color: mapIconColors.lavender },
		{ name: 'gym', x: 334, y: 46, color: mapIconColors.green },
		{ name: 'shop', x: 518, y: 46, color: mapIconColors.yellow },
		{ name: 'gym', x: 69, y: 155, color: mapIconColors.teal },
		{ name: 'food', x: 115, y: 109, color: mapIconColors.pink },
		{ name: 'cash', x: 150, y: 288, color: mapIconColors.green },
		{ name: 'clothes', x: 52, y: 362, color: mapIconColors.teal },
		{ name: 'coffee', x: 288, y: 370, color: mapIconColors.yellow },
		{ name: 'wrench', x: 494, y: 384, color: mapIconColors.lavender }
	]
};

const infoBoxPadding = { top: 10, side: 12, bottom: 12 };
const infoBoxRowGap = 7;
const portraitSize = 38;
const portraitGap = 9;
const tagIconSize = 13;
const tagIconGap = 6;

const titleLineHeight = 22;
const tagLineHeight = 14;
const briefingLineHeight = 11.5 * 1.45;
const maxTitleLines = 2;
const maxTagLines = 2;
const maxBriefingLines = 6;

export function previewWidth(format: MissionFormat): number {
	const widths: Record<MissionFormat, number> = { story: 360, post: 560, wide: 640 };
	return widths[format];
}

export function pinHeightFraction(format: MissionFormat): number {
	const frame = formatFrames[format];
	return frame.pinY / frame.height;
}

export function drawingFrameWidth(format: MissionFormat): number {
	return formatFrames[format].width;
}

export function mapPlacement(format: MissionFormat): MapPlacement {
	const frame = formatFrames[format];
	return {
		map: mapArea(frame),
		pinX: frame.pinX,
		pinY: frame.pinY,
		scale: formatSizes[format].width / frame.width
	};
}

export function layoutMission(
	mission: Mission,
	measure: MeasureText,
	mapFacts: MapFacts
): MissionLayout {
	const frame = formatFrames[mission.format];
	const onLand = landCheck(mapArea(frame), mapFacts.isLand);
	const pin = pinLayout(mission, frame);
	const infoBox = infoBoxLayout(mission, frame, measure);
	const watermark = watermarkLayout(frame, measure, mapFacts.credit);
	const mapIcons = mapIconsFor(mission.format, onLand).filter(
		(icon) => !overlaps(icon.badge, padded(watermark.box, occupiedPadding))
	);
	const occupied = [
		pinArea(pin),
		infoBox.box,
		watermark.box,
		...mapIcons.map((icon) => icon.badge)
	];
	return {
		width: frame.width,
		height: frame.height,
		scale: formatSizes[mission.format].width / frame.width,
		map: mapArea(frame),
		mapLabels: mapLabels(mapArea(frame), mapFacts.placeNames, mapFacts.placeNameColor),
		mapDots: scatteredMapDots(mission.format, frame, occupied, onLand),
		mapIcons,
		pin,
		infoBox,
		watermark
	};
}

export interface MapSquareSpot {
	x: number;
	y: number;
	color: string;
}

export interface ViewMarks {
	icons: MapIconSpot[];
	squares: MapSquareSpot[];
}

export function layoutView(
	mission: Mission,
	frame: DrawingFrame,
	scale: number,
	measure: MeasureText,
	credit: string,
	marks: ViewMarks
): MissionLayout {
	const map = { x: 0, y: 0, width: frame.width, height: frame.height };
	const pin = pinLayout(mission, frame);
	const infoBox = infoBoxLayout(mission, frame, measure);
	const watermark = watermarkLayout(frame, measure, credit);
	const occupied = [pinArea(pin), infoBox.box, watermark.box];
	const isFree = (area: Rectangle) =>
		isInsideFrame(area, frame) &&
		!occupied.some((taken) => overlaps(area, padded(taken, occupiedPadding)));
	return {
		width: frame.width,
		height: frame.height,
		scale,
		map,
		mapLabels: mapLabels(map, [], ''),
		mapDots: marks.squares.map(mapSquareAt).filter((dot) => isFree(dot.area)),
		mapIcons: marks.icons.map(placedMapIcon).filter((icon) => isFree(icon.badge)),
		pin,
		infoBox,
		watermark
	};
}

function mapSquareAt(spot: MapSquareSpot): MapDot {
	const half = mapDotSize / 2;
	return {
		area: { x: spot.x - half, y: spot.y - half, width: mapDotSize, height: mapDotSize },
		color: spot.color
	};
}

function barlowCondensed(weight: 600 | 700, size: number): string {
	return `${weight} ${size}px "Barlow Condensed", sans-serif`;
}

function inter(weight: 400 | 500, size: number): string {
	return `${weight} ${size}px Inter, sans-serif`;
}

function textBlock(
	style: TextStyle,
	align: TextBlock['align'],
	lines: TextLine[],
	baseline: TextBlock['baseline'] = 'middle'
): TextBlock {
	return { style, align, baseline, lines };
}

function stackedLines(texts: string[], x: number, top: number, lineHeight: number): TextLine[] {
	return texts.map((text, index) => ({ text, x, y: top + index * lineHeight + lineHeight / 2 }));
}

function mapArea(frame: DrawingFrame): Rectangle {
	const side = Math.max(frame.width, frame.height);
	return { x: (frame.width - side) / 2, y: (frame.height - side) / 2, width: side, height: side };
}

function mapLabels(map: Rectangle, placeNames: MapPlaceName[], color: string): TextBlock {
	const mapScale = map.width / mapSourceSize;
	const style = {
		font: barlowCondensed(600, 22 * mapScale),
		letterSpacing: 3 * mapScale,
		color
	};
	const lines = placeNames.map((place) => ({
		text: place.text,
		x: map.x + place.x * mapScale,
		y: map.y + place.y * mapScale
	}));
	return textBlock(style, 'left', lines, 'alphabetic');
}

function landCheck(map: Rectangle, isLand: IsLand): (area: Rectangle) => boolean {
	const toMapUnits = mapSourceSize / map.width;
	const pointOnLand = (x: number, y: number) =>
		isLand((x - map.x) * toMapUnits, (y - map.y) * toMapUnits);
	return (area) =>
		pointOnLand(area.x, area.y) &&
		pointOnLand(area.x + area.width, area.y) &&
		pointOnLand(area.x, area.y + area.height) &&
		pointOnLand(area.x + area.width, area.y + area.height) &&
		pointOnLand(area.x + area.width / 2, area.y + area.height / 2);
}

function scatteredMapDots(
	format: MissionFormat,
	frame: DrawingFrame,
	occupied: Rectangle[],
	onLand: (area: Rectangle) => boolean
): MapDot[] {
	const random = seededRandom(scatterSeeds[format]);
	const dots: MapDot[] = [];
	for (let count = 0; count < scatteredSquareCount; count++) {
		const x = scatterMargin + random() * (frame.width - 2 * scatterMargin - mapDotSize);
		const y = scatterMargin + random() * (frame.height - 2 * scatterMargin - mapDotSize);
		dots.push(mapDot(x, y, random()));
		if (random() < 0.3) dots.push(mapDot(x + 7, y + (random() - 0.5) * 6, random()));
	}
	return dots.filter(
		(dot) =>
			isInsideFrame(dot.area, frame) &&
			onLand(dot.area) &&
			!occupied.some((area) => overlaps(dot.area, padded(area, occupiedPadding)))
	);
}

function mapDot(x: number, y: number, colourRoll: number): MapDot {
	return {
		area: { x, y, width: mapDotSize, height: mapDotSize },
		color: squareColour(colourRoll)
	};
}

export function squareColour(roll: number): string {
	if (roll < 0.7) return mapDotColors.peach;
	if (roll < 0.9) return mapDotColors.green;
	return mapDotColors.blue;
}

export function seededRandom(seed: number): () => number {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
	};
}

function isInsideFrame(area: Rectangle, frame: DrawingFrame): boolean {
	return (
		area.x >= 0 &&
		area.y >= 0 &&
		area.x + area.width <= frame.width &&
		area.y + area.height <= frame.height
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

function padded(area: Rectangle, padding: number): Rectangle {
	return {
		x: area.x - padding,
		y: area.y - padding,
		width: area.width + padding * 2,
		height: area.height + padding * 2
	};
}

function pinArea(pin: PinLayout): Rectangle {
	return { x: pin.x - 30, y: pin.y - pin.ringRadius, width: 60, height: pin.ringRadius + 45 };
}

function mapIconsFor(format: MissionFormat, onLand: (area: Rectangle) => boolean): MapIcon[] {
	return mapIconSpots[format].map(placedMapIcon).filter((icon) => onLand(icon.badge));
}

function placedMapIcon(spot: MapIconSpot): MapIcon {
	const badgeTop = spot.y - mapIconSize / 2;
	const glyphCentreY = badgeTop + (mapIconSize * markerBadgeBodyCentreY) / iconGridSize;
	const glyphSize = mapIconSize * 0.56;
	return {
		name: spot.name,
		badge: {
			x: spot.x - mapIconSize / 2,
			y: badgeTop,
			width: mapIconSize,
			height: mapIconSize
		},
		glyph: {
			x: spot.x - glyphSize / 2,
			y: glyphCentreY - glyphSize / 2,
			width: glyphSize,
			height: glyphSize
		},
		badgeColor: spot.color,
		glyphColor: textColorOnAccent(spot.color)
	};
}

function markAt(
	mission: Mission,
	centerX: number,
	centerY: number,
	initialsStyle: TextStyle,
	iconSize: number
): Mark {
	if (mission.pinStyle === 'icon') {
		return {
			kind: 'icon',
			name: mission.pinIcon,
			area: {
				x: centerX - iconSize / 2,
				y: centerY - iconSize / 2,
				width: iconSize,
				height: iconSize
			},
			color: initialsStyle.color
		};
	}
	return {
		kind: 'initials',
		text: textBlock(initialsStyle, 'center', [
			{ text: mission.pinInitials, x: centerX, y: centerY }
		])
	};
}

function pinLayout(mission: Mission, frame: DrawingFrame): PinLayout {
	const labelTop = frame.pinY + pinRingRadius + 4;
	const labelLineHeight = 16;
	const font = barlowCondensed(700, 14);
	const markStyle = { font, letterSpacing: 0.3, color: textColorOnAccent(mission.accent) };
	const labelStyle = { font, letterSpacing: 0.3, color: '#FFFFFF' };
	return {
		x: frame.pinX,
		y: frame.pinY,
		radius: pinRadius,
		tipY: frame.pinY + pinRadius + 4.5,
		ringRadius: pinRingRadius,
		mark: markAt(mission, frame.pinX, frame.pinY, markStyle, 19),
		label: textBlock(labelStyle, 'center', [
			{ text: mission.pinLabel, x: frame.pinX, y: labelTop + labelLineHeight / 2 }
		])
	};
}

function infoBoxLayout(mission: Mission, frame: DrawingFrame, measure: MeasureText): InfoBoxLayout {
	const boxX = frame.pinX + pinRingRadius + cardGapFromPin;
	const boxWidth = Math.min(maxCardWidth, frame.width - cardEdgeMargin - boxX);
	const height = infoBoxAt(mission, boxX, boxWidth, 0, measure).box.height;
	return infoBoxAt(mission, boxX, boxWidth, topCentredOnPin(frame, height), measure);
}

function topCentredOnPin(frame: DrawingFrame, cardHeight: number): number {
	const centred = frame.pinY - cardHeight / 2;
	const lowestTop = frame.height - watermarkClearance - cardHeight;
	return Math.min(Math.max(centred, cardEdgeMargin), lowestTop);
}

function infoBoxAt(
	mission: Mission,
	boxX: number,
	boxWidth: number,
	boxTop: number,
	measure: MeasureText
): InfoBoxLayout {
	const barHeight = 3;
	const contentX = boxX + infoBoxPadding.side;
	const contentWidth = boxWidth - infoBoxPadding.side * 2;
	const headTop = boxTop + barHeight + infoBoxPadding.top;

	const head = headRow(mission, contentX, contentWidth, headTop, measure);
	const tagLine = tagLineRow(
		mission.tagLine,
		mission.tagIcon,
		contentX,
		contentWidth,
		head.bottom + infoBoxRowGap,
		measure
	);
	const briefingTop = (tagLine?.bottom ?? head.bottom) + infoBoxRowGap;
	const briefing = briefingRow(mission.briefing, contentX, contentWidth, briefingTop, measure);
	const boxBottom = briefing.bottom + infoBoxPadding.bottom;

	return {
		box: { x: boxX, y: boxTop, width: boxWidth, height: boxBottom - boxTop },
		radius: 2,
		barHeight,
		portrait: head.portrait,
		portraitRadius: 2,
		portraitMark: head.portraitMark,
		title: head.title,
		tagLine:
			tagLine === null
				? null
				: { icon: tagLine.icon, iconName: tagLine.iconName, text: tagLine.text },
		briefing: briefing.text
	};
}

function headRow(
	mission: Mission,
	contentX: number,
	contentWidth: number,
	top: number,
	measure: MeasureText
) {
	const titleStyle = { font: barlowCondensed(700, 22), letterSpacing: 0.4, color: '#FFFFFF' };
	const titleX = contentX + portraitSize + portraitGap;
	const titleTexts = wrapText(
		mission.title.toUpperCase(),
		contentWidth - portraitSize - portraitGap,
		(text) => measure(text, titleStyle),
		maxTitleLines
	);
	const titleHeight = titleTexts.length * titleLineHeight;
	const height = Math.max(portraitSize, titleHeight);
	const portrait = {
		x: contentX,
		y: top + (height - portraitSize) / 2,
		width: portraitSize,
		height: portraitSize
	};
	const portraitInitialsStyle = {
		font: barlowCondensed(700, 17),
		letterSpacing: 0,
		color: textColorOnAccent(mission.accent)
	};
	return {
		bottom: top + height,
		portrait,
		portraitMark: markAt(
			mission,
			portrait.x + portraitSize / 2,
			portrait.y + portraitSize / 2,
			portraitInitialsStyle,
			28
		),
		title: textBlock(
			titleStyle,
			'left',
			stackedLines(titleTexts, titleX, top + (height - titleHeight) / 2, titleLineHeight)
		)
	};
}

function tagLineRow(
	tagLine: string,
	tagIcon: IconName,
	contentX: number,
	contentWidth: number,
	top: number,
	measure: MeasureText
) {
	if (tagLine.trim() === '') return null;
	const style = { font: inter(500, 11.5), letterSpacing: 0, color: '#DCE0EA' };
	const textX = contentX + tagIconSize + tagIconGap;
	const texts = wrapText(
		tagLine,
		contentWidth - tagIconSize - tagIconGap,
		(text) => measure(text, style),
		maxTagLines
	);
	const textHeight = texts.length * tagLineHeight;
	const height = Math.max(tagIconSize, textHeight);
	return {
		bottom: top + height,
		iconName: tagIcon,
		icon: {
			x: contentX,
			y: top + (height - tagIconSize) / 2,
			width: tagIconSize,
			height: tagIconSize
		},
		text: textBlock(
			style,
			'left',
			stackedLines(texts, textX, top + (height - textHeight) / 2, tagLineHeight)
		)
	};
}

function briefingRow(
	briefing: string,
	contentX: number,
	contentWidth: number,
	top: number,
	measure: MeasureText
) {
	const style = { font: inter(400, 11.5), letterSpacing: 0, color: '#E6E9F0' };
	const texts = wrapText(briefing, contentWidth, (text) => measure(text, style), maxBriefingLines);
	return {
		bottom: top + texts.length * briefingLineHeight,
		text: textBlock(style, 'left', stackedLines(texts, contentX, top, briefingLineHeight))
	};
}

function watermarkLayout(
	frame: DrawingFrame,
	measure: MeasureText,
	credit: string | null
): MissionLayout['watermark'] {
	const style = { font: inter(500, 8.5), letterSpacing: 0, color: 'rgba(255, 255, 255, 0.85)' };
	const text = credit === null ? watermarkText : `${watermarkText} · ${credit}`;
	const paddingX = 5;
	const width = measure(text, style) + paddingX * 2;
	const box = {
		x: frame.width - watermarkMargin - width,
		y: frame.height - watermarkMargin - watermarkHeight,
		width,
		height: watermarkHeight
	};
	return {
		box,
		radius: 3,
		text: textBlock(style, 'left', [{ text, x: box.x + paddingX, y: box.y + watermarkHeight / 2 }])
	};
}
