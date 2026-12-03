import { textColorOnAccent } from '../lib/contrast';
import type { MapTheme } from '../mission/mission';
import type { Place } from '../mission/places';
import { iconPaths, markerBadgePath } from './icons';
import {
	inviteMapIconSize,
	scatteredInviteMarks,
	type InviteMapIcon,
	type InviteMapSquare
} from './inviteMapMarks';
import { drawingFrameWidth, type Rectangle } from './layout';
import {
	boxAround,
	fitsInside,
	invitePinPosition,
	paddingThatPlacesPin,
	storyMatchingView
} from './invitePin';
import { AttributionControl, MapLibreMap, Marker, NavigationControl } from './mapLibre';
import { mapStyleFor, waterLayerIds } from './mapStyle';
import { realMapZoom } from './realMap';

const furthestZoomOut = 3;
const cardGapFromPin = 34;
const cardEdgeMargin = 8;
const glideDuration = 450;
const zoomOutThatHidesMarks = 1;
const svgNamespace = 'http://www.w3.org/2000/svg';
const badgeGlyphTransform = 'translate(5.28 3.28) scale(0.56)';

export interface InviteMapHandle {
	bringCardIntoView: () => void;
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
	map.once('idle', () => addScatteredMarks(map, place));
	map.on('zoom', () => {
		container.classList.toggle('invite-map-far', map.getZoom() < startZoom - zoomOutThatHidesMarks);
	});
	return {
		bringCardIntoView: () => {
			const content = boxAround(pin.getBoundingClientRect(), card.getBoundingClientRect());
			if (fitsInside(content, container.getBoundingClientRect(), cardEdgeMargin)) return;
			map.easeTo({ center: spot, duration: prefersReducedMotion() ? 0 : glideDuration });
		},
		whenDrawn: (callback) => map.once('idle', callback),
		remove: () => map.remove()
	};
}

function viewLikeTheStory(container: HTMLElement) {
	return storyMatchingView(container.clientWidth, drawingFrameWidth('story'), realMapZoom);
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

function addScatteredMarks(map: MapLibreMap, place: Place) {
	const width = map.getContainer().clientWidth;
	const height = map.getContainer().clientHeight;
	const { icons, squares } = scatteredInviteMarks({
		width,
		height,
		keepOut: keepOutZones(width, height),
		isLand: (x, y) => map.queryRenderedFeatures([x, y], { layers: waterLayerIds }).length === 0,
		seed: seedFor(place)
	});
	for (const square of squares) addMark(map, square, squareElement(square));
	for (const icon of icons) addMark(map, icon, iconBadgeElement(icon));
}

function addMark(map: MapLibreMap, spot: { x: number; y: number }, element: HTMLElement) {
	new Marker({ element }).setLngLat(map.unproject([spot.x, spot.y])).addTo(map);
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
