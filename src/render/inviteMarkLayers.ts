import type { ExpressionSpecification } from 'maplibre-gl';
import { textColorOnAccent } from '../lib/contrast';
import { prefersReducedMotion } from '../lib/motion';
import type { Place } from '../mission/places';
import { iconPaths, markerBadgePath, type IconName } from './icons';
import { iconsAroundThePin, inviteMapIconSize, worldwideIcons } from './inviteMapMarks';
import type { Rectangle } from './layout';
import type { MapLibreMap } from './mapLibre';
import { waterLayerIds } from './mapStyle';

const sourceId = 'invite-marks';
const iconsFromZoom = 12;
const recheckAfterZoomingIn = 2;
const imagePixelRatio = 2;
const badgePadding = 2;
const dotRadius = 3.5;
const fadeDuration = 250;
const shownOnceOnLand: ExpressionSpecification = ['number', ['feature-state', 'shown'], 0];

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
	name: IconName;
	color: string;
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
		paint: {
			'circle-radius': dotRadius,
			'circle-color': ['get', 'color'],
			'circle-stroke-color': 'rgba(14, 16, 22, 0.6)',
			'circle-stroke-width': 1,
			'circle-opacity': shownOnceOnLand,
			'circle-stroke-opacity': shownOnceOnLand
		}
	});
	map.addLayer({
		id: 'invite-mark-icons',
		type: 'symbol',
		source: sourceId,
		minzoom: iconsFromZoom,
		layout: {
			'icon-image': ['get', 'image'],
			'icon-allow-overlap': true,
			'icon-ignore-placement': true
		},
		paint: { 'icon-opacity': shownOnceOnLand }
	});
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
	const icons = iconsAroundThePin({
		width,
		height,
		pin: map.project([place.longitude, place.latitude]),
		keepOut,
		isLand: (x, y) => map.queryRenderedFeatures([x, y], { layers: waterLayerIds }).length === 0,
		seed: seedFor(place)
	});
	return icons.map((icon) => {
		const { lng, lat } = map.unproject([icon.x, icon.y]);
		return { longitude: lng, latitude: lat, name: icon.name, color: icon.color };
	});
}

function marksAcrossTheWorld(place: Place): Omit<Mark, 'id'>[] {
	return worldwideIcons(place, seedFor(place)).map((icon) => ({
		longitude: icon.longitude,
		latitude: icon.latitude,
		name: icon.name,
		color: icon.color
	}));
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
			properties: { image: imageNameOf(mark), color: mark.color }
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
	for (const mark of marks) {
		const name = imageNameOf(mark);
		if (map.hasImage(name)) continue;
		map.addImage(name, badgeImage(mark.name, mark.color), { pixelRatio: imagePixelRatio });
	}
}

function imageNameOf(mark: { name: IconName; color: string }): string {
	return `badge-${mark.name}-${mark.color}`;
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
