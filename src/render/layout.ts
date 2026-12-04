import { watermarkText } from '../config';
import { textColorOnAccent } from '../lib/contrast';
import { wrapText } from '../lib/wrapText';
import type { Cheat } from '../mission/cheats';
import { formatSizes, type Mission, type MissionFormat } from '../mission/mission';
import { iconGridSize, markerBadgeBodyCentreY, type IconName } from './icons';
import { iconsAroundThePin, seedFor, type PlacedIcon } from './mapMarks';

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
	align: 'left' | 'center' | 'right';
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
	barHeight: number;
	portrait: Rectangle;
	portraitMark: Mark;
	title: TextBlock;
	tagLine: { icon: Rectangle; iconName: IconName; text: TextBlock } | null;
	briefing: TextBlock;
	cheatRow: CardCheatRow | null;
}

export interface CardCheatRow {
	divider: Rectangle;
	content: HudLayout;
}

export interface MapIcon {
	name: IconName;
	badge: Rectangle;
	glyph: Rectangle;
	badgeColor: string;
	glyphColor: string;
}

export type HudIconName = 'bank' | 'cash' | 'star';

export interface HudLayout {
	icons: { name: HudIconName; area: Rectangle }[];
	amounts: TextBlock | null;
}

export interface MissionLayout {
	width: number;
	height: number;
	scale: number;
	map: Rectangle;
	mapLabels: TextBlock;
	mapIcons: MapIcon[];
	pin: PinLayout;
	infoBox: InfoBoxLayout;
	watermark: { box: Rectangle; radius: number; text: TextBlock };
	hud: HudLayout | null;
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

export const linkPreviewSize = { width: 1200, height: 630 };
const linkPreviewFrame: DrawingFrame = { width: 640, height: 336, pinX: 196, pinY: 160 };

const pinRadius = 14;
const pinRingRadius = pinRadius + 5;
const cardGapFromPin = 12;
const cardEdgeMargin = 12;
const maxCardWidth = 300;
const watermarkMargin = 4;
const watermarkHeight = 14;
const watermarkClearance = watermarkMargin + watermarkHeight + 8;

export const mapSourceSize = 800;

const hudMargin = 12;
const hudRowHeight = 28;
const hudRowGap = 2;
const hudIconGap = 5;
const hudStarSize = 26;
const hudStarGap = 2;
export const wantedStars = 5;
const cardCheatGap = 7;
const cardCheatRowHeight = 17;
const cardCheatAmountGap = 12;
const cardCheatAmountStyle: TextStyle = {
	font: '700 15px "Barlow Condensed", sans-serif',
	letterSpacing: 0.4,
	color: '#FFFFFF'
};
const hudAmountStyle: TextStyle = {
	font: '700 26px "Barlow Condensed", sans-serif',
	letterSpacing: 0.5,
	color: '#FFFFFF'
};
export const paydayRows: { amount: string; icon: HudIconName }[] = [
	{ amount: '$67 000', icon: 'bank' },
	{ amount: '$4 200', icon: 'cash' }
];

const mapIconSize = 24;
const occupiedPadding = 3;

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
	return placementOn(formatFrames[format], formatSizes[format].width);
}

export function linkPreviewMapPlacement(): MapPlacement {
	return placementOn(linkPreviewFrame, linkPreviewSize.width);
}

export function layoutMission(
	mission: Mission,
	measure: MeasureText,
	mapFacts: MapFacts
): MissionLayout {
	const format = mission.format;
	return layoutOnFrame(mission, formatFrames[format], formatSizes[format].width, measure, mapFacts);
}

export function layoutLinkPreview(
	mission: Mission,
	measure: MeasureText,
	mapFacts: MapFacts
): MissionLayout {
	return layoutOnFrame(mission, linkPreviewFrame, linkPreviewSize.width, measure, mapFacts);
}

function placementOn(frame: DrawingFrame, imageWidth: number): MapPlacement {
	return {
		map: mapArea(frame),
		pinX: frame.pinX,
		pinY: frame.pinY,
		scale: imageWidth / frame.width
	};
}

function layoutOnFrame(
	mission: Mission,
	frame: DrawingFrame,
	imageWidth: number,
	measure: MeasureText,
	mapFacts: MapFacts
): MissionLayout {
	const pin = pinLayout(mission, frame);
	const infoBox = infoBoxLayout(mission, frame, measure);
	const watermark = watermarkLayout(frame, measure, mapFacts.credit);
	const hud = hudLayout(mission.cheat, frame);
	const taken = [
		pinArea(pin),
		infoBox.box,
		watermark.box,
		...(hud === null ? [] : [hudArea(hud, measure)])
	];
	const mapIcons = mapIconsAroundThePin(mission, frame, taken, mapFacts.isLand);
	return {
		width: frame.width,
		height: frame.height,
		scale: imageWidth / frame.width,
		map: mapArea(frame),
		mapLabels: mapLabels(mapArea(frame), mapFacts.placeNames, mapFacts.placeNameColor),
		mapIcons,
		pin,
		infoBox,
		watermark,
		hud
	};
}

export function layoutView(
	mission: Mission,
	frame: DrawingFrame,
	scale: number,
	measure: MeasureText,
	credit: string
): MissionLayout {
	const map = { x: 0, y: 0, width: frame.width, height: frame.height };
	return {
		width: frame.width,
		height: frame.height,
		scale,
		map,
		mapLabels: mapLabels(map, [], ''),
		mapIcons: [],
		pin: pinLayout(mission, frame),
		infoBox: infoBoxLayout(mission, frame, measure),
		watermark: watermarkLayout(frame, measure, credit),
		hud: hudLayout(mission.cheat, frame)
	};
}

function hudLayout(cheat: Cheat | null, frame: DrawingFrame): HudLayout | null {
	if (cheat === null) return null;
	if (cheat === 'payday') return paydayHud(frame);
	return wantedHud(frame);
}

function paydayHud(frame: DrawingFrame): HudLayout {
	const iconCentreX = frame.width - hudMargin - hudRowHeight / 2;
	const amountRight = frame.width - hudMargin - hudRowHeight - hudIconGap;
	const rowCentre = (index: number) =>
		hudMargin + hudRowHeight / 2 + index * (hudRowHeight + hudRowGap);
	const icons = paydayRows.map((row, index) => ({
		name: row.icon,
		area: squareAround(iconCentreX, rowCentre(index), hudRowHeight)
	}));
	const lines = paydayRows.map((row, index) => ({
		text: row.amount,
		x: amountRight,
		y: rowCentre(index)
	}));
	return { icons, amounts: textBlock(hudAmountStyle, 'right', lines) };
}

function wantedHud(frame: DrawingFrame): HudLayout {
	const right = frame.width - hudMargin;
	const icons = Array.from({ length: wantedStars }, (_, index) => {
		const starsToTheRight = wantedStars - 1 - index;
		const centreX = right - hudStarSize / 2 - starsToTheRight * (hudStarSize + hudStarGap);
		return {
			name: 'star' as const,
			area: squareAround(centreX, hudMargin + hudStarSize / 2, hudStarSize)
		};
	});
	return { icons, amounts: null };
}

function hudArea(hud: HudLayout, measure: MeasureText): Rectangle {
	const amountLines = hud.amounts?.lines ?? [];
	const amountLefts = amountLines.map((line) => line.x - measure(line.text, hudAmountStyle));
	const left = Math.min(...hud.icons.map((icon) => icon.area.x), ...amountLefts);
	const top = Math.min(...hud.icons.map((icon) => icon.area.y));
	const right = Math.max(...hud.icons.map((icon) => icon.area.x + icon.area.width));
	const bottom = Math.max(...hud.icons.map((icon) => icon.area.y + icon.area.height));
	return { x: left, y: top, width: right - left, height: bottom - top };
}

function squareAround(centreX: number, centreY: number, size: number): Rectangle {
	return { x: centreX - size / 2, y: centreY - size / 2, width: size, height: size };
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

function pointOnLand(map: Rectangle, isLand: IsLand): (x: number, y: number) => boolean {
	const toMapUnits = mapSourceSize / map.width;
	return (x, y) => isLand((x - map.x) * toMapUnits, (y - map.y) * toMapUnits);
}

function padded(area: Rectangle, padding: number): Rectangle {
	return {
		x: area.x - padding,
		y: area.y - padding,
		width: area.width + padding * 2,
		height: area.height + padding * 2
	};
}

function mapIconsAroundThePin(
	mission: Mission,
	frame: DrawingFrame,
	taken: Rectangle[],
	isLand: IsLand
): MapIcon[] {
	return iconsAroundThePin({
		width: frame.width,
		height: frame.height,
		pin: { x: frame.pinX, y: frame.pinY },
		keepOut: taken.map((area) => padded(area, occupiedPadding)),
		isLand: pointOnLand(mapArea(frame), isLand),
		seed: seedFor(mission.place)
	}).map(placedMapIcon);
}

function pinArea(pin: PinLayout): Rectangle {
	return { x: pin.x - 30, y: pin.y - pin.ringRadius, width: 60, height: pin.ringRadius + 45 };
}

function placedMapIcon(spot: PlacedIcon): MapIcon {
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
	const barHeight = 4.5;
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
	const cheatRowTop = briefing.bottom + infoBoxRowGap;
	const cheatRow =
		mission.cheat === null
			? null
			: cardCheatRow(mission.cheat, contentX, contentWidth, cheatRowTop, measure);
	const contentBottom = cheatRow === null ? briefing.bottom : cheatRowBottom(cheatRowTop);
	const boxBottom = contentBottom + infoBoxPadding.bottom;

	return {
		box: { x: boxX, y: boxTop, width: boxWidth, height: boxBottom - boxTop },
		barHeight,
		portrait: head.portrait,
		portraitMark: head.portraitMark,
		title: head.title,
		tagLine:
			tagLine === null
				? null
				: { icon: tagLine.icon, iconName: tagLine.iconName, text: tagLine.text },
		briefing: briefing.text,
		cheatRow
	};
}

function cardCheatRow(
	cheat: Cheat,
	contentX: number,
	contentWidth: number,
	top: number,
	measure: MeasureText
): CardCheatRow {
	const centreY = top + cardCheatGap + cardCheatRowHeight / 2;
	return {
		divider: { x: contentX, y: top, width: contentWidth, height: 0.8 },
		content:
			cheat === 'payday'
				? paydayCardRow(contentX, centreY, measure)
				: wantedCardRow(contentX, centreY)
	};
}

function cheatRowBottom(top: number): number {
	return top + cardCheatGap + cardCheatRowHeight;
}

function paydayCardRow(left: number, centreY: number, measure: MeasureText): HudLayout {
	const icons: HudLayout['icons'] = [];
	const lines: TextLine[] = [];
	let x = left;
	for (const row of paydayRows) {
		lines.push({ text: row.amount, x, y: centreY });
		x += measure(row.amount, cardCheatAmountStyle) + 3;
		icons.push({
			name: row.icon,
			area: squareAround(x + cardCheatRowHeight / 2, centreY, cardCheatRowHeight)
		});
		x += cardCheatRowHeight + cardCheatAmountGap;
	}
	return { icons, amounts: textBlock(cardCheatAmountStyle, 'left', lines) };
}

function wantedCardRow(left: number, centreY: number): HudLayout {
	const icons = Array.from({ length: wantedStars }, (_, index) => ({
		name: 'star' as const,
		area: squareAround(
			left + cardCheatRowHeight / 2 + index * (cardCheatRowHeight + 1),
			centreY,
			cardCheatRowHeight
		)
	}));
	return { icons, amounts: null };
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
