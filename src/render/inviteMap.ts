import type { LngLat } from 'maplibre-gl';
import { textColorOnAccent } from '../lib/contrast';
import type { MapTheme } from '../mission/mission';
import type { Place } from '../mission/places';
import { iconPaths, markerBadgePath, type IconName } from './icons';
import {
	inviteMapIconSize,
	scatteredInviteMarks,
	type InviteMapIcon,
	type InviteMapSquare
} from './inviteMapMarks';
import { drawingFrameWidth, type Rectangle, type ViewMarks } from './layout';
import {
	boxAround,
	fitsInside,
	invitePinPosition,
	paddingThatPlacesPin,
	storyMatchingView
} from './invitePin';
import { AttributionControl, MapLibreMap, Marker, NavigationControl } from './mapLibre';
import { mapStyleFor, waterLayerIds } from './mapStyle';
import { copyOf, realMapZoom } from './realMap';
import type { CapturedView } from './renderMission';

const furthestZoomOut = 3;
const cardGapFromPin = 34;
const cardEdgeMargin = 8;
const glideDuration = 450;
const zoomOutThatHidesMarks = 1;
const svgNamespace = 'http://www.w3.org/2000/svg';
const badgeGlyphTransform = 'translate(5.28 3.28) scale(0.56)';

interface PlacedMarks {
	icons: { name: IconName; color: string; at: LngLat }[];
	squares: { color: string; at: LngLat }[];
}

export interface InviteMapHandle {
	bringCardIntoView: () => void;
	captureView: () => Promise<CapturedView>;
	whenDrawn: (callback: () => void) => void;
	remove: () => void;
}

export function showInviteMap(
	container: HTMLElement,
	pin: HTMLElement,
	card: HTMLElement,
	place: Place,
	theme: MapTheme,
	onMapTap: () => void
): InviteMapHandle {
	const spot: [number, number] = [place.longitude, place.latitude];
	const startZoom = viewLikeTheStory(container).zoom;
	const map = new MapLibreMap({
		container,
		style: mapStyleFor(theme),
		center: spot,
		zoom: startZoom,
		minZoom: furthestZoomOut,
		cooperativeGestures: true,
		attributionControl: false
	});
	const fitToSquare = () => {
		map.setPadding(paddingThatPlacesPin(container.clientWidth, container.clientHeight));
		card.style.width = `${roomRightOfPin(container.clientWidth)}px`;
		card.style.setProperty('--card-scale', String(viewLikeTheStory(container).cardScale));
	};
	fitToSquare();
	map.on('resize', fitToSquare);
	map.addControl(new AttributionControl({ compact: false }), 'top-left');
	map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
	new Marker({ element: pin }).setLngLat(spot).addTo(map);
	new Marker({ element: card, anchor: 'left', offset: [cardGapFromPin, 0] })
		.setLngLat(spot)
		.addTo(map);
	map.on('click', (event) => {
		if (!isOnMarker(event.originalEvent.target)) onMapTap();
	});
	let placedMarks: PlacedMarks = { icons: [], squares: [] };
	map.once('idle', () => {
		placedMarks = addScatteredMarks(map, place);
	});
	map.on('zoom', () => {
		container.classList.toggle('invite-map-far', map.getZoom() < startZoom - zoomOutThatHidesMarks);
	});

	function bringCardIntoView() {
		const content = boxAround(pin.getBoundingClientRect(), card.getBoundingClientRect());
		if (fitsInside(content, container.getBoundingClientRect(), cardEdgeMargin)) return;
		map.easeTo({ center: spot, duration: prefersReducedMotion() ? 0 : glideDuration });
	}

	async function captureView(): Promise<CapturedView> {
		bringCardIntoView();
		await settled(map);
		const { cardScale } = viewLikeTheStory(container);
		const pinSpot = map.project(spot);
		const frame = {
			width: container.clientWidth / cardScale,
			height: container.clientHeight / cardScale,
			pinX: pinSpot.x / cardScale,
			pinY: pinSpot.y / cardScale
		};
		const marksShown = !container.classList.contains('invite-map-far');
		const marks = marksShown
			? marksInView(map, placedMarks, cardScale)
			: { icons: [], squares: [] };
		const mapImage = await drawnCopy(map);
		return { map: mapImage, frame, marks, scale: mapImage.width / frame.width };
	}

	return {
		bringCardIntoView,
		captureView,
		whenDrawn: (callback) => map.once('idle', callback),
		remove: () => map.remove()
	};
}

function viewLikeTheStory(container: HTMLElement) {
	return storyMatchingView(container.clientWidth, drawingFrameWidth('story'), realMapZoom);
}

async function settled(map: MapLibreMap): Promise<void> {
	const idle = map.once('idle');
	map.triggerRepaint();
	await idle;
}

function drawnCopy(map: MapLibreMap): Promise<HTMLCanvasElement> {
	return new Promise((resolve) => {
		// WebGL clears the map's canvas after each frame, so copy it right after a frame is drawn.
		map.once('render', () => resolve(copyOf(map.getCanvas())));
		map.triggerRepaint();
	});
}

function marksInView(map: MapLibreMap, placed: PlacedMarks, cardScale: number): ViewMarks {
	const inStoryUnits = (at: LngLat) => {
		const point = map.project(at);
		return { x: point.x / cardScale, y: point.y / cardScale };
	};
	return {
		icons: placed.icons.map((icon) => ({
			name: icon.name,
			color: icon.color,
			...inStoryUnits(icon.at)
		})),
		squares: placed.squares.map((square) => ({ color: square.color, ...inStoryUnits(square.at) }))
	};
}

function prefersReducedMotion(): boolean {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isOnMarker(target: EventTarget | null): boolean {
	return target instanceof Element && target.closest('.maplibregl-marker') !== null;
}

function roomRightOfPin(mapWidth: number): number {
	return mapWidth * (1 - invitePinPosition.x) - cardGapFromPin - cardEdgeMargin;
}

function addScatteredMarks(map: MapLibreMap, place: Place): PlacedMarks {
	const width = map.getContainer().clientWidth;
	const height = map.getContainer().clientHeight;
	const { icons, squares } = scatteredInviteMarks({
		width,
		height,
		keepOut: keepOutZones(width, height),
		isLand: (x, y) => map.queryRenderedFeatures([x, y], { layers: waterLayerIds }).length === 0,
		seed: seedFor(place)
	});
	return {
		squares: squares.map((square) => ({
			color: square.color,
			at: addMark(map, square, squareElement(square))
		})),
		icons: icons.map((icon) => ({
			name: icon.name,
			color: icon.color,
			at: addMark(map, icon, iconBadgeElement(icon))
		}))
	};
}

function addMark(map: MapLibreMap, spot: { x: number; y: number }, element: HTMLElement): LngLat {
	const at = map.unproject([spot.x, spot.y]);
	new Marker({ element }).setLngLat(at).addTo(map);
	return at;
}

function keepOutZones(width: number, height: number): Rectangle[] {
	const pinX = width * invitePinPosition.x;
	const pinY = height * invitePinPosition.y;
	const pin = { x: pinX - 40, y: pinY - 40, width: 80, height: 100 };
	const card = { x: pinX + 30, y: pinY - 100, width: width - pinX - 30, height: 200 };
	const prompts = { x: width - 260, y: height - 230, width: 260, height: 230 };
	const zoomButtons = { x: width - 50, y: 0, width: 50, height: 80 };
	const credit = { x: 0, y: 0, width, height: 24 };
	return [pin, card, prompts, zoomButtons, credit];
}

function seedFor(place: Place): number {
	return Math.round(place.latitude * 10000) ^ Math.round(place.longitude * 10000);
}

function squareElement(square: InviteMapSquare): HTMLElement {
	const element = document.createElement('div');
	element.className = 'invite-map-mark invite-map-square';
	element.style.background = square.color;
	return element;
}

function iconBadgeElement(icon: InviteMapIcon): HTMLElement {
	const element = document.createElement('div');
	element.className = 'invite-map-mark';
	const size = String(inviteMapIconSize);
	const svg = svgElement('svg', { width: size, height: size, viewBox: '0 0 24 24' });
	svg.append(
		svgElement('path', { d: markerBadgePath, fill: icon.color, class: 'invite-map-badge' }),
		svgElement('path', {
			d: iconPaths[icon.name],
			fill: 'none',
			stroke: textColorOnAccent(icon.color),
			'stroke-width': '3',
			'stroke-linecap': 'round',
			'stroke-linejoin': 'round',
			transform: badgeGlyphTransform
		})
	);
	element.append(svg);
	return element;
}

function svgElement(name: string, attributes: Record<string, string>): SVGElement {
	const element = document.createElementNS(svgNamespace, name);
	for (const [attribute, value] of Object.entries(attributes))
		element.setAttribute(attribute, value);
	return element;
}
