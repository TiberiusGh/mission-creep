import { Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import type { MapTheme } from '../mission/mission';
import type { Place } from '../mission/places';
import type { MapPlacement } from './layout';
import { mapStyleFor } from './mapStyle';

setWorkerUrl(workerUrl);

const realMapZoom = 14.2;
const loadingTimeout = 20000;

export async function renderRealMap(
	place: Place,
	placement: MapPlacement,
	theme: MapTheme
): Promise<HTMLCanvasElement> {
	const container = offscreenContainer(placement.map.width);
	const map = new MapLibreMap({
		container,
		style: mapStyleFor(theme),
		center: [place.longitude, place.latitude],
		zoom: realMapZoom,
		interactive: false,
		attributionControl: false,
		fadeDuration: 0,
		pixelRatio: placement.scale,
		canvasContextAttributes: { preserveDrawingBuffer: true }
	});
	try {
		const middle = placement.map.width / 2;
		map.panBy(
			[middle - (placement.pinX - placement.map.x), middle - (placement.pinY - placement.map.y)],
			{ animate: false }
		);
		await withTimeout(Promise.race([map.once('idle'), failureOf(map)]), loadingTimeout);
		return copyOf(map.getCanvas());
	} finally {
		map.remove();
		container.remove();
	}
}

function failureOf(map: MapLibreMap): Promise<never> {
	return map.once('error').then((event) => {
		throw event.error;
	});
}

function offscreenContainer(side: number): HTMLDivElement {
	const container = document.createElement('div');
	container.setAttribute('aria-hidden', 'true');
	Object.assign(container.style, {
		position: 'fixed',
		left: '-100000px',
		top: '0',
		width: `${side}px`,
		height: `${side}px`
	});
	document.body.append(container);
	return container;
}

function copyOf(canvas: HTMLCanvasElement): HTMLCanvasElement {
	const copy = document.createElement('canvas');
	copy.width = canvas.width;
	copy.height = canvas.height;
	const context = copy.getContext('2d');
	if (context === null) throw new Error('This browser cannot draw on a canvas.');
	context.drawImage(canvas, 0, 0);
	return copy;
}

function withTimeout<Result>(promise: Promise<Result>, milliseconds: number): Promise<Result> {
	return Promise.race([
		promise,
		new Promise<never>((_resolve, reject) =>
			setTimeout(() => reject(new Error('The map took too long to load.')), milliseconds)
		)
	]);
}
