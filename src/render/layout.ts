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

export interface Rectangle {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface TextLine {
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

interface FormatFrame {
	width: number;
	height: number;
	pinX: number;
	pinY: number;
}

const formatFrames: Record<MissionFormat, FormatFrame> = {
	story: { width: 360, height: 640, pinX: 44, pinY: 300 },
	post: { width: 560, height: 560, pinX: 150, pinY: 270 },
	wide: { width: 640, height: 360, pinX: 200, pinY: 170 }
};

const pinRadius = 14;
const pinRingRadius = pinRadius + 5;
const cardGapFromPin = 12;
const cardEdgeMargin = 12;
const maxCardWidth = 300;
const watermarkClearance = 12 + 23 + 8;

const mapSourceSize = 800;
const mapPlaceNames = [
	{ text: 'OLD TOWN', x: 230, y: 335 },
	{ text: 'THE MARINA', x: 455, y: 560 }
];

const mapIconSize = 24;
const mapIconColors = {
	yellow: '#F6D278',
	teal: '#5CC8B8',
	lavender: '#C6A2F0',
	green: '#B8E0B8',
	pink: '#F078A8'
};
const mapDotSize = 5;
const mapDotColors = { peach: '#F7D3C8', green: '#5CC46C', blue: '#94ABE6' };
const mapDotClusterShapes: { x: number; y: number; color: string }[][] = [
	[
		{ x: 0, y: 0, color: mapDotColors.peach },
		{ x: 8, y: -2, color: mapDotColors.green },
		{ x: 16, y: 1, color: mapDotColors.peach },
		{ x: 4, y: 8, color: mapDotColors.peach },
		{ x: 12, y: 9, color: mapDotColors.green }
	],
	[
		{ x: 0, y: 0, color: mapDotColors.peach },
		{ x: 7, y: 4, color: mapDotColors.peach },
		{ x: 14, y: 0, color: mapDotColors.blue },
		{ x: 3, y: 11, color: mapDotColors.green },
		{ x: 11, y: 12, color: mapDotColors.peach },
		{ x: 18, y: 8, color: mapDotColors.peach }
	]
];
const mapDotClusters: Record<MissionFormat, { x: number; y: number }[]> = {
	story: [
		{ x: 90, y: 70 },
		{ x: 250, y: 100 },
		{ x: 110, y: 440 },
		{ x: 90, y: 560 },
		{ x: 220, y: 560 }
	],
	post: [
		{ x: 110, y: 90 },
		{ x: 300, y: 110 },
		{ x: 500, y: 220 },
		{ x: 110, y: 470 },
		{ x: 300, y: 420 },
		{ x: 480, y: 400 }
	],
	wide: [
		{ x: 190, y: 30 },
		{ x: 420, y: 35 },
		{ x: 560, y: 100 },
		{ x: 80, y: 228 },
		{ x: 340, y: 300 },
		{ x: 580, y: 230 }
	]
};

interface MapIconSpot {
	name: IconName;
	x: number;
	y: number;
	color: string;
}

const mapIconSpots: Record<MissionFormat, MapIconSpot[]> = {
	story: [
		{ name: 'food', x: 40, y: 60, color: mapIconColors.yellow },
		{ name: 'car', x: 150, y: 120, color: mapIconColors.lavender },
		{ name: 'shop', x: 300, y: 70, color: mapIconColors.yellow },
		{ name: 'gym', x: 40, y: 190, color: mapIconColors.teal },
		{ name: 'gym', x: 230, y: 160, color: mapIconColors.green },
		{ name: 'food', x: 320, y: 160, color: mapIconColors.pink },
		{ name: 'cash', x: 60, y: 470, color: mapIconColors.green },
		{ name: 'clothes', x: 150, y: 520, color: mapIconColors.teal },
		{ name: 'coffee', x: 300, y: 500, color: mapIconColors.yellow },
		{ name: 'wrench', x: 40, y: 600, color: mapIconColors.lavender }
	],
	post: [
		{ name: 'food', x: 40, y: 40, color: mapIconColors.yellow },
		{ name: 'car', x: 200, y: 60, color: mapIconColors.lavender },
		{ name: 'shop', x: 400, y: 50, color: mapIconColors.yellow },
		{ name: 'gym', x: 520, y: 140, color: mapIconColors.green },
		{ name: 'gym', x: 50, y: 170, color: mapIconColors.teal },
		{ name: 'food', x: 520, y: 300, color: mapIconColors.pink },
		{ name: 'cash', x: 60, y: 400, color: mapIconColors.green },
		{ name: 'clothes', x: 200, y: 470, color: mapIconColors.teal },
		{ name: 'coffee', x: 420, y: 450, color: mapIconColors.yellow },
		{ name: 'wrench', x: 40, y: 520, color: mapIconColors.lavender }
	],
	wide: [
		{ name: 'food', x: 40, y: 40, color: mapIconColors.yellow },
		{ name: 'car', x: 125, y: 58, color: mapIconColors.lavender },
		{ name: 'gym', x: 290, y: 40, color: mapIconColors.green },
		{ name: 'shop', x: 590, y: 40, color: mapIconColors.yellow },
		{ name: 'gym', x: 60, y: 135, color: mapIconColors.teal },
		{ name: 'food', x: 600, y: 160, color: mapIconColors.pink },
		{ name: 'cash', x: 130, y: 250, color: mapIconColors.green },
		{ name: 'clothes', x: 45, y: 315, color: mapIconColors.teal },
		{ name: 'coffee', x: 250, y: 322, color: mapIconColors.yellow },
		{ name: 'wrench', x: 430, y: 334, color: mapIconColors.lavender }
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
	return formatFrames[format].width;
}

export function layoutMission(mission: Mission, measure: MeasureText): MissionLayout {
	const frame = formatFrames[mission.format];
	return {
		width: frame.width,
		height: frame.height,
		scale: formatSizes[mission.format].width / frame.width,
		map: mapArea(frame),
		mapLabels: mapLabels(mapArea(frame)),
		mapDots: mapDotsFor(mission.format),
		mapIcons: mapIconsFor(mission.format),
		pin: pinLayout(mission, frame),
		infoBox: infoBoxLayout(mission, frame, measure),
		watermark: watermarkLayout(frame, measure)
	};
}

function barlowCondensed(weight: 600 | 700, size: number): string {
	return `${weight} ${size}px "Barlow Condensed"`;
}

function inter(weight: 400 | 500, size: number): string {
	return `${weight} ${size}px Inter`;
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

function mapArea(frame: FormatFrame): Rectangle {
	const side = Math.max(frame.width, frame.height);
	return { x: (frame.width - side) / 2, y: (frame.height - side) / 2, width: side, height: side };
}

function mapLabels(map: Rectangle): TextBlock {
	const mapScale = map.width / mapSourceSize;
	const style = {
		font: barlowCondensed(600, 22 * mapScale),
		letterSpacing: 3 * mapScale,
		color: '#5B6475'
	};
	const lines = mapPlaceNames.map((place) => ({
		text: place.text,
		x: map.x + place.x * mapScale,
		y: map.y + place.y * mapScale
	}));
	return textBlock(style, 'left', lines, 'alphabetic');
}

function mapDotsFor(format: MissionFormat): MapDot[] {
	return mapDotClusters[format].flatMap((cluster, index) =>
		mapDotClusterShapes[index % mapDotClusterShapes.length].map((dot) => ({
			area: {
				x: cluster.x + dot.x,
				y: cluster.y + dot.y,
				width: mapDotSize,
				height: mapDotSize
			},
			color: dot.color
		}))
	);
}

function mapIconsFor(format: MissionFormat): MapIcon[] {
	return mapIconSpots[format].map(placedMapIcon);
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

function pinLayout(mission: Mission, frame: FormatFrame): PinLayout {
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

function infoBoxLayout(mission: Mission, frame: FormatFrame, measure: MeasureText): InfoBoxLayout {
	const boxX = frame.pinX + pinRingRadius + cardGapFromPin;
	const boxWidth = Math.min(maxCardWidth, frame.width - cardEdgeMargin - boxX);
	const height = infoBoxAt(mission, boxX, boxWidth, 0, measure).box.height;
	return infoBoxAt(mission, boxX, boxWidth, topCentredOnPin(frame, height), measure);
}

function topCentredOnPin(frame: FormatFrame, cardHeight: number): number {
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

function watermarkLayout(frame: FormatFrame, measure: MeasureText): MissionLayout['watermark'] {
	const style = { font: inter(500, 11), letterSpacing: 0, color: 'rgba(255, 255, 255, 0.8)' };
	const margin = 12;
	const paddingX = 9;
	const height = 23;
	const width = measure(watermarkText, style) + paddingX * 2;
	const box = {
		x: frame.width - margin - width,
		y: frame.height - margin - height,
		width,
		height
	};
	return {
		box,
		radius: 6,
		text: textBlock(style, 'left', [
			{ text: watermarkText, x: box.x + paddingX, y: box.y + height / 2 }
		])
	};
}
