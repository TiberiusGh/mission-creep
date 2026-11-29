import { watermarkText } from '../config';
import { textColorOnAccent } from '../lib/contrast';
import { wrapText } from '../lib/wrapText';
import { formatSizes, type Mission, type MissionFormat } from '../mission/mission';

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

export interface PinLayout {
	x: number;
	y: number;
	radius: number;
	borderWidth: number;
	initials: TextBlock;
	label: TextBlock;
}

export interface InfoBoxLayout {
	box: Rectangle;
	radius: number;
	barHeight: number;
	portrait: Rectangle;
	portraitRadius: number;
	portraitInitials: TextBlock;
	title: TextBlock;
	tagLine: { icon: Rectangle; text: TextBlock } | null;
	briefing: TextBlock;
}

export interface MissionLayout {
	width: number;
	height: number;
	scale: number;
	map: Rectangle;
	mapLabels: TextBlock;
	badge: {
		box: Rectangle;
		radius: number;
		dot: { x: number; y: number; radius: number };
		text: TextBlock;
	};
	pin: PinLayout;
	infoBox: InfoBoxLayout;
	watermark: { box: Rectangle; radius: number; text: TextBlock };
}

interface FormatFrame {
	width: number;
	height: number;
	pinX: number;
	pinY: number;
	boxX: number;
	boxY: number;
	boxWidth: number;
}

const formatFrames: Record<MissionFormat, FormatFrame> = {
	story: { width: 360, height: 640, pinX: 150, pinY: 250, boxX: 20, boxY: 330, boxWidth: 320 },
	post: { width: 560, height: 560, pinX: 180, pinY: 210, boxX: 236, boxY: 150, boxWidth: 300 },
	wide: { width: 640, height: 360, pinX: 190, pinY: 175, boxX: 256, boxY: 64, boxWidth: 356 }
};

const mapSourceSize = 800;
const mapPlaceNames = [
	{ text: 'Saltmarsh', x: 200, y: 232 },
	{ text: 'Old Town', x: 540, y: 98 },
	{ text: 'Gull Key', x: 540, y: 700 }
];

const badgeText = 'NEW MISSION';

const infoBoxPadding = { top: 12, side: 14, bottom: 14 };
const infoBoxRowGap = 8;
const portraitSize = 44;
const portraitGap = 10;
const tagIconSize = 15;
const tagIconGap = 7;

const titleLineHeight = 25;
const tagLineHeight = 16;
const briefingLineHeight = 13 * 1.45;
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
		badge: badgeLayout(measure),
		pin: pinLayout(mission, frame),
		infoBox: infoBoxLayout(mission, frame, measure),
		watermark: watermarkLayout(frame, measure)
	};
}

function barlowCondensed(weight: 600 | 700, size: number): string {
	return `${weight} ${size}px "Barlow Condensed"`;
}

function inter(weight: 400 | 500 | 600, size: number): string {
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
		font: inter(600, 17 * mapScale),
		letterSpacing: 0,
		color: '#3F4A50'
	};
	const lines = mapPlaceNames.map((place) => ({
		text: place.text,
		x: map.x + place.x * mapScale,
		y: map.y + place.y * mapScale
	}));
	return textBlock(style, 'left', lines, 'alphabetic');
}

function badgeLayout(measure: MeasureText): MissionLayout['badge'] {
	const style = { font: barlowCondensed(700, 15), letterSpacing: 1, color: '#FFFFFF' };
	const paddingX = 10;
	const paddingY = 6;
	const dotSize = 8;
	const dotGap = 7;
	const lineHeight = 18;
	const box = {
		x: 14,
		y: 14,
		width: paddingX * 2 + dotSize + dotGap + measure(badgeText, style),
		height: paddingY * 2 + lineHeight
	};
	const middleY = box.y + box.height / 2;
	return {
		box,
		radius: 6,
		dot: { x: box.x + paddingX + dotSize / 2, y: middleY, radius: dotSize / 2 },
		text: textBlock(style, 'left', [
			{ text: badgeText, x: box.x + paddingX + dotSize + dotGap, y: middleY }
		])
	};
}

function pinLayout(mission: Mission, frame: FormatFrame): PinLayout {
	const radius = 20;
	const labelTop = frame.pinY + 30;
	const labelLineHeight = 20;
	const font = barlowCondensed(700, 17);
	return {
		x: frame.pinX,
		y: frame.pinY,
		radius,
		borderWidth: 2,
		initials: textBlock(
			{ font, letterSpacing: 0, color: textColorOnAccent(mission.accent) },
			'center',
			[{ text: mission.pinInitials, x: frame.pinX, y: frame.pinY }]
		),
		label: textBlock({ font, letterSpacing: 0, color: '#FFFFFF' }, 'center', [
			{ text: mission.pinLabel.toUpperCase(), x: frame.pinX, y: labelTop + labelLineHeight / 2 }
		])
	};
}

function infoBoxLayout(mission: Mission, frame: FormatFrame, measure: MeasureText): InfoBoxLayout {
	const barHeight = 3;
	const contentX = frame.boxX + infoBoxPadding.side;
	const contentWidth = frame.boxWidth - infoBoxPadding.side * 2;
	const headTop = frame.boxY + barHeight + infoBoxPadding.top;

	const head = headRow(mission, contentX, contentWidth, headTop, measure);
	const tagLine = tagLineRow(
		mission.tagLine,
		contentX,
		contentWidth,
		head.bottom + infoBoxRowGap,
		measure
	);
	const briefingTop = (tagLine?.bottom ?? head.bottom) + infoBoxRowGap;
	const briefing = briefingRow(mission.briefing, contentX, contentWidth, briefingTop, measure);
	const boxBottom = briefing.bottom + infoBoxPadding.bottom;

	return {
		box: { x: frame.boxX, y: frame.boxY, width: frame.boxWidth, height: boxBottom - frame.boxY },
		radius: 10,
		barHeight,
		portrait: head.portrait,
		portraitRadius: 6,
		portraitInitials: head.portraitInitials,
		title: head.title,
		tagLine: tagLine === null ? null : { icon: tagLine.icon, text: tagLine.text },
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
	const titleStyle = { font: barlowCondensed(700, 25), letterSpacing: 0.4, color: '#FFFFFF' };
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
		font: barlowCondensed(700, 20),
		letterSpacing: 0,
		color: textColorOnAccent(mission.accent)
	};
	return {
		bottom: top + height,
		portrait,
		portraitInitials: textBlock(portraitInitialsStyle, 'center', [
			{
				text: mission.pinInitials,
				x: portrait.x + portraitSize / 2,
				y: portrait.y + portraitSize / 2
			}
		]),
		title: textBlock(
			titleStyle,
			'left',
			stackedLines(titleTexts, titleX, top + (height - titleHeight) / 2, titleLineHeight)
		)
	};
}

function tagLineRow(
	tagLine: string,
	contentX: number,
	contentWidth: number,
	top: number,
	measure: MeasureText
) {
	if (tagLine.trim() === '') return null;
	const style = { font: inter(500, 13), letterSpacing: 0, color: '#DCE0EA' };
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
	const style = { font: inter(400, 13), letterSpacing: 0, color: '#E6E9F0' };
	const texts = wrapText(briefing, contentWidth, (text) => measure(text, style), maxBriefingLines);
	return {
		bottom: top + texts.length * briefingLineHeight,
		text: textBlock(style, 'left', stackedLines(texts, contentX, top, briefingLineHeight))
	};
}

function watermarkLayout(frame: FormatFrame, measure: MeasureText): MissionLayout['watermark'] {
	const style = { font: inter(500, 11), letterSpacing: 0, color: '#FFFFFF' };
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
