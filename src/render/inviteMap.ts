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
import type { Rectangle } from './layout';
import { AttributionControl, MapLibreMap, Marker, NavigationControl } from './mapLibre';
import { mapStyleFor, waterLayerIds } from './mapStyle';

const inviteZoom = 15;
const marksHiddenBelowZoom = 14;
const svgNamespace = 'http://www.w3.org/2000/svg';
const badgeGlyphTransform = 'translate(5.28 3.28) scale(0.56)';

export interface InviteMapHandle {
	coverBottom: (pixels: number) => void;
	remove: () => void;
}

export function showInviteMap(
	container: HTMLElement,
	pin: HTMLElement,
	place: Place,
	theme: MapTheme,
	coveredFromBottom: number
): InviteMapHandle {
	const spot: [number, number] = [place.longitude, place.latitude];
	const map = new MapLibreMap({
		container,
		style: mapStyleFor(theme),
		center: spot,
		zoom: inviteZoom,
		cooperativeGestures: true,
		attributionControl: false
	});
	const coverBottom = (pixels: number) =>
		map.setPadding({ top: 0, right: 0, bottom: pixels, left: 0 });
	coverBottom(coveredFromBottom);
	map.addControl(new AttributionControl({ compact: false }), 'top-left');
	map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
	new Marker({ element: pin }).setLngLat(spot).addTo(map);
	map.once('idle', () => addScatteredMarks(map, place));
	map.on('zoom', () => {
		container.classList.toggle('invite-map-far', map.getZoom() < marksHiddenBelowZoom);
	});
	return { coverBottom, remove: () => map.remove() };
}

function addScatteredMarks(map: MapLibreMap, place: Place) {
	const width = map.getContainer().clientWidth;
	const visibleHeight = map.getContainer().clientHeight - (map.getPadding().bottom ?? 0);
	const { icons, squares } = scatteredInviteMarks({
		width,
		height: visibleHeight,
		keepOut: keepOutZones(width, visibleHeight),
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
	const pinZone = { x: width / 2 - 50, y: height / 2 - 40, width: 100, height: 90 };
	const zoomButtons = { x: width - 50, y: 0, width: 50, height: 80 };
	const credit = { x: 0, y: 0, width, height: 30 };
	return [pinZone, zoomButtons, credit];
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
