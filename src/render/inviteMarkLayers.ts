import type { ExpressionSpecification } from 'maplibre-gl';
import { textColorOnAccent } from '../lib/contrast';
import { prefersReducedMotion } from '../lib/motion';
import type { Place } from '../mission/places';
import { iconPaths, markerBadgePath, type IconName } from './icons';
import { inviteMapIconSize, scatteredInviteMarks, worldwideIcons } from './inviteMapMarks';
import type { Rectangle } from './layout';
import type { MapLibreMap } from './mapLibre';
import { waterLayerIds } from './mapStyle';

const sourceId = 'invite-marks';
const iconsFromZoom = 12;
const recheckAfterZoomingIn = 2;
const imagePixelRatio = 2;
const badgePadding = 2;
const squareSize = 8;
const dotRadius = 3.5;
const fadeDuration = 250;
const shownOnceOnLand: ExpressionSpecification = ['number', ['feature-state', 'shown'], 0];

type MarkLook = { kind: 'icon'; name: IconName; color: string } | { kind: 'square'; color: string };

interface Fade {
	id: number;
	show: boolean;
}

export interface MarkLayers {
	whenRevealed: () => Promise<void>;
}

interface Mark {
	id: number;
	longitude: number;
	latitude: number;
	look: MarkLook;
}

export function addMarkLayers(map: MapLibreMap, place: Place, keepOut: Rectangle[]): MarkLayers {
	const marks = numbered([
		...marksAroundThePin(map, place, keepOut),
		...marksAcrossTheWorld(place)
	]);
	addImagesFor(map, marks);
	map.addSource(sourceId, { type: 'geojson', data: featureCollectionOf(marks) });
	map.addLayer({
		id: 'invite-mark-dots',
		type: 'circle',
		source: sourceId,
		maxzoom: iconsFromZoom,
		filter: ['==', ['get', 'kind'], 'icon'],
		paint: {
			'circle-radius': dotRadius,
			'circle-color': ['get', 'color'],
			'circle-stroke-color': 'rgba(14, 16, 22, 0.6)',
			'circle-stroke-width': 1,
			'circle-opacity': shownOnceOnLand,
			'circle-stroke-opacity': shownOnceOnLand
		}
	});
	for (const kind of ['square', 'icon'] as const) {
		map.addLayer({
			id: `invite-mark-${kind}s`,
			type: 'symbol',
			source: sourceId,
			minzoom: iconsFromZoom,
			filter: ['==', ['get', 'kind'], kind],
			layout: {
				'icon-image': ['get', 'image'],
				'icon-allow-overlap': true,
				'icon-ignore-placement': true
			},
			paint: { 'icon-opacity': shownOnceOnLand }
		});
	}
	const shownOnLand = new Map<number, boolean>();
	const checkedAtZoom = new Map<number, number>();
	let fading = Promise.resolve();
	const revealMarksOnLand = () => {
		const fades = landChecks(map, marks, checkedAtZoom, shownOnLand);
		if (fades.length > 0) fading = faded(map, fades);
	};
	revealMarksOnLand();
	map.on('idle', revealMarksOnLand);
	return { whenRevealed: () => fading };
}

function marksAroundThePin(
	map: MapLibreMap,
	place: Place,
	keepOut: Rectangle[]
): Omit<Mark, 'id'>[] {
	const { clientWidth: width, clientHeight: height } = map.getContainer();
	const { icons, squares } = scatteredInviteMarks({
		width,
		height,
		keepOut,
		isLand: (x, y) => map.queryRenderedFeatures([x, y], { layers: waterLayerIds }).length === 0,
		seed: seedFor(place)
	});
	const at = (spot: { x: number; y: number }) => {
		const { lng, lat } = map.unproject([spot.x, spot.y]);
		return { longitude: lng, latitude: lat };
	};
	return [
		...squares.map((square) => ({ ...at(square), look: squareLook(square.color) })),
		...icons.map((icon) => ({ ...at(icon), look: iconLook(icon.name, icon.color) }))
	];
}

function marksAcrossTheWorld(place: Place): Omit<Mark, 'id'>[] {
	return worldwideIcons(place, seedFor(place)).map((icon) => ({
		longitude: icon.longitude,
		latitude: icon.latitude,
		look: iconLook(icon.name, icon.color)
	}));
}

function iconLook(name: IconName, color: string): MarkLook {
	return { kind: 'icon', name, color };
}

function squareLook(color: string): MarkLook {
	return { kind: 'square', color };
}

function numbered(marks: Omit<Mark, 'id'>[]): Mark[] {
	return marks.map((mark, index) => ({ ...mark, id: index + 1 }));
}

function featureCollectionOf(marks: Mark[]) {
	return {
		type: 'FeatureCollection' as const,
		features: marks.map((mark) => ({
			type: 'Feature' as const,
			id: mark.id,
			geometry: { type: 'Point' as const, coordinates: [mark.longitude, mark.latitude] },
			properties: { kind: mark.look.kind, image: imageNameOf(mark.look), color: mark.look.color }
		}))
	};
}

function landChecks(
	map: MapLibreMap,
	marks: Mark[],
	checkedAtZoom: Map<number, number>,
	shownOnLand: Map<number, boolean>
): Fade[] {
	const zoom = map.getZoom();
	const { clientWidth: width, clientHeight: height } = map.getContainer();
	const fades: Fade[] = [];
	for (const mark of marks) {
		const lastCheck = checkedAtZoom.get(mark.id);
		if (lastCheck !== undefined && zoom < lastCheck + recheckAfterZoomingIn) continue;
		const point = map.project([mark.longitude, mark.latitude]);
		if (point.x < 0 || point.y < 0 || point.x > width || point.y > height) continue;
		const onLand =
			map.queryRenderedFeatures([point.x, point.y], { layers: waterLayerIds }).length === 0;
		checkedAtZoom.set(mark.id, zoom);
		if ((shownOnLand.get(mark.id) ?? false) === onLand) continue;
		shownOnLand.set(mark.id, onLand);
		fades.push({ id: mark.id, show: onLand });
	}
	return fades;
}

function faded(map: MapLibreMap, fades: Fade[]): Promise<void> {
	const showAt = (progress: number) => {
		for (const fade of fades) {
			const shown = fade.show ? progress : 1 - progress;
			map.setFeatureState({ source: sourceId, id: fade.id }, { shown });
		}
	};
	if (prefersReducedMotion()) {
		showAt(1);
		return Promise.resolve();
	}
	return new Promise((resolve) => {
		const start = performance.now();
		const step = (now: number) => {
			const progress = Math.min(1, (now - start) / fadeDuration);
			showAt(progress);
			if (progress < 1) requestAnimationFrame(step);
			else resolve();
		};
		requestAnimationFrame(step);
	});
}

function addImagesFor(map: MapLibreMap, marks: Mark[]) {
	for (const { look } of marks) {
		const name = imageNameOf(look);
		if (map.hasImage(name)) continue;
		const image =
			look.kind === 'icon' ? badgeImage(look.name, look.color) : squareImage(look.color);
		map.addImage(name, image, { pixelRatio: imagePixelRatio });
	}
}

function imageNameOf(look: MarkLook): string {
	if (look.kind === 'icon') return `badge-${look.name}-${look.color}`;
	return `square-${look.color}`;
}

function badgeImage(name: IconName, color: string): ImageData {
	const side = inviteMapIconSize + badgePadding * 2;
	const context = drawingContext(side);
	context.translate(badgePadding, badgePadding);
	context.scale(inviteMapIconSize / 24, inviteMapIconSize / 24);
	context.shadowColor = 'rgba(0, 0, 0, 0.3)';
	context.shadowBlur = 2 * imagePixelRatio;
	context.shadowOffsetY = imagePixelRatio;
	const badge = new Path2D(markerBadgePath);
	context.fillStyle = color;
	context.fill(badge);
	context.shadowColor = 'transparent';
	context.strokeStyle = 'rgba(14, 16, 22, 0.45)';
	context.lineWidth = 1.4;
	context.stroke(badge);
	context.transform(0.56, 0, 0, 0.56, 5.28, 3.28);
	context.strokeStyle = textColorOnAccent(color);
	context.lineWidth = 3;
	context.lineCap = 'round';
	context.lineJoin = 'round';
	context.stroke(new Path2D(iconPaths[name]));
	return context.getImageData(0, 0, side * imagePixelRatio, side * imagePixelRatio);
}

function squareImage(color: string): ImageData {
	const context = drawingContext(squareSize);
	context.beginPath();
	context.roundRect(1, 1, squareSize - 2, squareSize - 2, 1.5);
	context.fillStyle = color;
	context.fill();
	context.strokeStyle = 'rgba(14, 16, 22, 0.75)';
	context.lineWidth = 0.9;
	context.stroke();
	return context.getImageData(0, 0, squareSize * imagePixelRatio, squareSize * imagePixelRatio);
}

function drawingContext(side: number): CanvasRenderingContext2D {
	const canvas = document.createElement('canvas');
	canvas.width = side * imagePixelRatio;
	canvas.height = side * imagePixelRatio;
	const context = canvas.getContext('2d');
	if (context === null) throw new Error('This browser cannot draw on a canvas.');
	context.scale(imagePixelRatio, imagePixelRatio);
	return context;
}

function seedFor(place: Place): number {
	return Math.round(place.latitude * 10000) ^ Math.round(place.longitude * 10000);
}
