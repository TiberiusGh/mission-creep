import { iconGridSize, iconPaths, markerBadgePath, type IconName } from './icons';
import type {
	HudIconName,
	HudLayout,
	InfoBoxLayout,
	MapIcon,
	Mark,
	MissionLayout,
	PinLayout,
	Rectangle,
	TextBlock
} from './layout';

export type HudIcons = Record<HudIconName, CanvasImageSource>;

interface MissionImages {
	map: CanvasImageSource;
	portrait: ImageBitmap | null;
	hudIcons: HudIcons | null;
}

interface Shadow {
	color: string;
	blur: number;
	offsetY: number;
}

const panelFade = { nearPin: 'rgba(26, 29, 38, 0.92)', farSide: 'rgba(26, 29, 38, 0.62)' };
const watermarkColor = 'rgba(20, 23, 33, 0.2)';
const tagIconColor = '#DCE0EA';
const pinShadow: Shadow = { color: 'rgba(0, 0, 0, 0.3)', blur: 6, offsetY: 2 };
const pinOutline = { color: 'rgba(14, 16, 22, 0.55)', width: 1.2 };
const pinPointSpread = 0.42;
const pinOuterRing = {
	color: 'rgba(255, 255, 255, 0.95)',
	edgeColor: 'rgba(14, 16, 22, 0.35)',
	width: 1.5,
	edgeWidth: 3.5,
	segments: 4,
	gapAngle: 0.45
};
const pinLabelOutline = { color: 'rgba(14, 16, 22, 0.85)', width: 3 };
const hudAmountOutline = { color: 'rgba(14, 16, 22, 0.9)', width: 3.5 };
const policeLights = {
	red: { solid: 'rgba(229, 72, 77, 0.8)', clear: 'rgba(229, 72, 77, 0)' },
	blue: { solid: 'rgba(70, 120, 255, 0.8)', clear: 'rgba(70, 120, 255, 0)' },
	reach: 44
};
const infoBoxShadow: Shadow = { color: 'rgba(0, 0, 0, 0.35)', blur: 30, offsetY: 10 };
const mapIconShadow: Shadow = { color: 'rgba(0, 0, 0, 0.3)', blur: 3, offsetY: 1 };
const mapIconEdge = { color: 'rgba(14, 16, 22, 0.45)', width: 1.4 };
const accentBarEdge = { color: '#0E1016', width: 0.8 };

export function drawMission(
	context: CanvasRenderingContext2D,
	layout: MissionLayout,
	accent: string,
	images: MissionImages
): void {
	context.save();
	context.scale(layout.scale, layout.scale);
	drawMap(context, layout, images.map);
	drawPin(context, layout.pin, accent, layout.scale);
	drawInfoBox(context, layout.infoBox, accent, images.portrait, layout.scale);
	drawWatermark(context, layout.watermark);
	if (layout.policeLights) drawPoliceLights(context, layout.width, layout.height);
	if (layout.hud !== null && images.hudIcons !== null) {
		drawHud(context, layout.hud, images.hudIcons);
	}
	context.restore();
}

function drawPoliceLights(context: CanvasRenderingContext2D, width: number, height: number) {
	const reach = policeLights.reach;
	drawEdgeGlow(context, policeLights.red, { x: 0, y: 0, width: reach, height }, [0, 0, reach, 0]);
	drawEdgeGlow(context, policeLights.red, { x: 0, y: 0, width, height: reach }, [0, 0, 0, reach]);
	drawEdgeGlow(context, policeLights.blue, { x: width - reach, y: 0, width: reach, height }, [
		width,
		0,
		width - reach,
		0
	]);
	drawEdgeGlow(context, policeLights.blue, { x: 0, y: height - reach, width, height: reach }, [
		0,
		height,
		0,
		height - reach
	]);
}

function drawEdgeGlow(
	context: CanvasRenderingContext2D,
	color: { solid: string; clear: string },
	area: Rectangle,
	[fromX, fromY, toX, toY]: [number, number, number, number]
) {
	const glow = context.createLinearGradient(fromX, fromY, toX, toY);
	glow.addColorStop(0, color.solid);
	glow.addColorStop(1, color.clear);
	context.fillStyle = glow;
	context.fillRect(area.x, area.y, area.width, area.height);
}

function drawHud(context: CanvasRenderingContext2D, hud: HudLayout, icons: HudIcons) {
	for (const icon of hud.icons) {
		const { x, y, width, height } = icon.area;
		context.drawImage(icons[icon.name], x, y, width, height);
	}
	if (hud.amounts !== null) drawTextBlockWithOutline(context, hud.amounts, hudAmountOutline);
}

function drawMap(context: CanvasRenderingContext2D, layout: MissionLayout, map: CanvasImageSource) {
	context.drawImage(map, layout.map.x, layout.map.y, layout.map.width, layout.map.height);
	drawTextBlock(context, layout.mapLabels);
	for (const icon of layout.mapIcons) {
		drawMapIcon(context, icon, layout.scale);
	}
}

function drawMapIcon(context: CanvasRenderingContext2D, icon: MapIcon, scale: number) {
	const marker = new Path2D(markerBadgePath);
	context.save();
	moveToIconGrid(context, icon.badge);
	context.save();
	applyShadow(context, mapIconShadow, scale);
	context.fillStyle = icon.badgeColor;
	context.fill(marker);
	context.restore();
	context.strokeStyle = mapIconEdge.color;
	context.lineWidth = mapIconEdge.width;
	context.stroke(marker);
	context.restore();
	drawIcon(context, icon.name, icon.glyph, icon.glyphColor);
}

function drawMark(context: CanvasRenderingContext2D, mark: Mark) {
	if (mark.kind === 'initials') {
		drawTextBlock(context, mark.text);
		return;
	}
	drawIcon(context, mark.name, mark.area, mark.color);
}

function drawIcon(
	context: CanvasRenderingContext2D,
	name: IconName,
	area: Rectangle,
	color: string
) {
	context.save();
	moveToIconGrid(context, area);
	context.strokeStyle = color;
	context.lineWidth = 2;
	context.lineCap = 'round';
	context.lineJoin = 'round';
	context.stroke(new Path2D(iconPaths[name]));
	context.restore();
}

function moveToIconGrid(context: CanvasRenderingContext2D, area: Rectangle) {
	const unit = area.width / iconGridSize;
	context.translate(area.x, area.y);
	context.scale(unit, unit);
}

function drawPin(context: CanvasRenderingContext2D, pin: PinLayout, accent: string, scale: number) {
	const marker = pinMarkerPath(pin);
	context.save();
	applyShadow(context, pinShadow, scale);
	context.fillStyle = accent;
	context.fill(marker);
	context.restore();
	context.strokeStyle = pinOutline.color;
	context.lineWidth = pinOutline.width;
	context.stroke(marker);
	drawBrokenRing(context, pin.x, pin.y, pin.ringRadius);
	drawMark(context, pin.mark);
	drawTextBlockWithOutline(context, pin.label, pinLabelOutline);
}

function pinMarkerPath(pin: PinLayout): Path2D {
	const marker = new Path2D();
	marker.arc(pin.x, pin.y, pin.radius, Math.PI / 2 + pinPointSpread, Math.PI / 2 - pinPointSpread);
	marker.lineTo(pin.x, pin.tipY);
	marker.closePath();
	return marker;
}

function drawBrokenRing(context: CanvasRenderingContext2D, x: number, y: number, radius: number) {
	strokeRingSegments(context, x, y, radius, pinOuterRing.edgeColor, pinOuterRing.edgeWidth);
	strokeRingSegments(context, x, y, radius, pinOuterRing.color, pinOuterRing.width);
}

function strokeRingSegments(
	context: CanvasRenderingContext2D,
	x: number,
	y: number,
	radius: number,
	color: string,
	width: number
) {
	const segmentAngle = (Math.PI * 2) / pinOuterRing.segments;
	context.save();
	context.strokeStyle = color;
	context.lineWidth = width;
	context.lineCap = 'round';
	for (let segment = 0; segment < pinOuterRing.segments; segment++) {
		const start = segment * segmentAngle - Math.PI / 4 + pinOuterRing.gapAngle / 2;
		context.beginPath();
		context.arc(x, y, radius, start, start + segmentAngle - pinOuterRing.gapAngle);
		context.stroke();
	}
	context.restore();
}

function drawInfoBox(
	context: CanvasRenderingContext2D,
	infoBox: InfoBoxLayout,
	accent: string,
	portrait: ImageBitmap | null,
	scale: number
) {
	const { box } = infoBox;
	context.save();
	applyShadow(context, infoBoxShadow, scale);
	context.fillStyle = fadingPanel(context, box);
	context.fillRect(box.x, box.y, box.width, box.height);
	context.restore();
	drawAccentBar(context, box, infoBox.barHeight, accent);

	drawPortrait(context, infoBox, accent, portrait);
	drawTextBlock(context, infoBox.title);
	if (infoBox.tagLine !== null) {
		drawIcon(context, infoBox.tagLine.iconName, infoBox.tagLine.icon, tagIconColor);
		drawTextBlock(context, infoBox.tagLine.text);
	}
	drawTextBlock(context, infoBox.briefing);
}

function drawAccentBar(
	context: CanvasRenderingContext2D,
	box: Rectangle,
	height: number,
	accent: string
) {
	const edge = accentBarEdge.width;
	context.fillStyle = accentBarEdge.color;
	context.fillRect(box.x, box.y, box.width, height);
	context.fillStyle = accent;
	context.fillRect(box.x + edge, box.y + edge, box.width - edge * 2, height - edge * 2);
}

function drawPortrait(
	context: CanvasRenderingContext2D,
	infoBox: InfoBoxLayout,
	accent: string,
	portrait: ImageBitmap | null
) {
	const area = infoBox.portrait;
	if (portrait === null) {
		context.fillStyle = accent;
		context.fillRect(area.x, area.y, area.width, area.height);
		drawMark(context, infoBox.portraitMark);
		return;
	}
	const crop = centeredSquareCrop(portrait.width, portrait.height);
	context.save();
	context.beginPath();
	context.rect(area.x, area.y, area.width, area.height);
	context.clip();
	context.drawImage(
		portrait,
		crop.x,
		crop.y,
		crop.size,
		crop.size,
		area.x,
		area.y,
		area.width,
		area.height
	);
	context.restore();
}

export function centeredSquareCrop(width: number, height: number) {
	const size = Math.min(width, height);
	return { x: (width - size) / 2, y: (height - size) / 2, size };
}

function drawWatermark(context: CanvasRenderingContext2D, watermark: MissionLayout['watermark']) {
	fillRoundedRectangle(context, watermark.box, watermark.radius, watermarkColor);
	drawTextBlock(context, watermark.text);
}

function drawTextBlock(context: CanvasRenderingContext2D, block: TextBlock) {
	applyTextStyle(context, block);
	context.fillStyle = block.style.color;
	for (const line of block.lines) {
		context.fillText(line.text, line.x, line.y);
	}
}

function drawTextBlockWithOutline(
	context: CanvasRenderingContext2D,
	block: TextBlock,
	outline: { color: string; width: number }
) {
	context.save();
	applyTextStyle(context, block);
	context.strokeStyle = outline.color;
	context.lineWidth = outline.width;
	context.lineJoin = 'round';
	for (const line of block.lines) {
		context.strokeText(line.text, line.x, line.y);
	}
	context.restore();
	drawTextBlock(context, block);
}

function applyTextStyle(context: CanvasRenderingContext2D, block: TextBlock) {
	context.font = block.style.font;
	context.letterSpacing = `${block.style.letterSpacing}px`;
	context.textAlign = block.align;
	context.textBaseline = block.baseline;
}

function fadingPanel(context: CanvasRenderingContext2D, box: Rectangle): CanvasGradient {
	const fade = context.createLinearGradient(box.x, 0, box.x + box.width, 0);
	fade.addColorStop(0, panelFade.nearPin);
	fade.addColorStop(1, panelFade.farSide);
	return fade;
}

function fillRoundedRectangle(
	context: CanvasRenderingContext2D,
	rectangle: Rectangle,
	radius: number,
	fill: string | CanvasGradient
) {
	context.fillStyle = fill;
	context.beginPath();
	context.roundRect(rectangle.x, rectangle.y, rectangle.width, rectangle.height, radius);
	context.fill();
}

function applyShadow(context: CanvasRenderingContext2D, shadow: Shadow, scale: number) {
	context.shadowColor = shadow.color;
	context.shadowBlur = shadow.blur * scale;
	context.shadowOffsetY = shadow.offsetY * scale;
}
