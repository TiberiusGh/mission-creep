import { prefersReducedMotion } from '../lib/motion';
import type { MapTheme } from '../mission/mission';
import type { Place } from '../mission/places';
import { addMarkLayers, type MarkLayers } from './inviteMarkLayers';
import { drawingFrameWidth, type Rectangle } from './layout';
import {
	boxAround,
	fitsInside,
	invitePinPosition,
	paddingThatPlacesPin,
	storyMatchingView
} from './invitePin';
import { MapLibreMap, Marker, NavigationControl } from './mapLibre';
import { mapStyleFor } from './mapStyle';
import { copyOf, realMapZoom } from './realMap';
import type { CapturedView } from './renderMission';

const furthestZoomOut = 3;
const cardGapFromPin = 34;
const cardEdgeMargin = 8;
const glideDuration = 450;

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
	onMapTap: () => void,
	zoomedOutBy: number
): InviteMapHandle {
	const spot: [number, number] = [place.longitude, place.latitude];
	const startZoom = viewLikeTheStory(container).zoom - zoomedOutBy;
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
	map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
	new Marker({ element: pin }).setLngLat(spot).addTo(map);
	new Marker({ element: card, anchor: 'left', offset: [cardGapFromPin, 0] })
		.setLngLat(spot)
		.addTo(map);
	map.on('click', (event) => {
		if (!isOnMarker(event.originalEvent.target)) onMapTap();
	});
	let markLayers: MarkLayers | null = null;
	map.once('idle', () => {
		markLayers = addMarkLayers(
			map,
			place,
			keepOutZones(container.clientWidth, container.clientHeight)
		);
	});

	function bringCardIntoView() {
		const content = boxAround(pin.getBoundingClientRect(), card.getBoundingClientRect());
		if (fitsInside(content, container.getBoundingClientRect(), cardEdgeMargin)) return;
		map.easeTo({ center: spot, duration: prefersReducedMotion() ? 0 : glideDuration });
	}

	async function captureView(): Promise<CapturedView> {
		bringCardIntoView();
		await settled(map);
		await markLayers?.whenRevealed();
		const { cardScale } = viewLikeTheStory(container);
		const pinSpot = map.project(spot);
		const frame = {
			width: container.clientWidth / cardScale,
			height: container.clientHeight / cardScale,
			pinX: pinSpot.x / cardScale,
			pinY: pinSpot.y / cardScale
		};
		const mapImage = await drawnCopy(map);
		return { map: mapImage, frame, scale: mapImage.width / frame.width };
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

function isOnMarker(target: EventTarget | null): boolean {
	return target instanceof Element && target.closest('.maplibregl-marker') !== null;
}

function roomRightOfPin(mapWidth: number): number {
	return mapWidth * (1 - invitePinPosition.x) - cardGapFromPin - cardEdgeMargin;
}

function keepOutZones(width: number, height: number): Rectangle[] {
	const pinX = width * invitePinPosition.x;
	const pinY = height * invitePinPosition.y;
	const pin = { x: pinX - 40, y: pinY - 40, width: 80, height: 100 };
	const card = { x: pinX + 30, y: pinY - 100, width: width - pinX - 30, height: 200 };
	const prompts = { x: width - 260, y: height - 230, width: 260, height: 230 };
	const zoomButtons = { x: width - 50, y: 0, width: 50, height: 80 };
	const credit = { x: 0, y: height - 24, width, height: 24 };
	return [pin, card, prompts, zoomButtons, credit];
}
