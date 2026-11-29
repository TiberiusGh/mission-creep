import type { MapTheme } from '../mission/mission';
import type { Place } from '../mission/places';
import { MapLibreMap, Marker, NavigationControl } from './mapLibre';
import { mapStyleFor } from './mapStyle';

const inviteZoom = 15;

export function showInviteMap(
	container: HTMLElement,
	pin: HTMLElement,
	place: Place,
	theme: MapTheme
): () => void {
	const spot: [number, number] = [place.longitude, place.latitude];
	const map = new MapLibreMap({
		container,
		style: mapStyleFor(theme),
		center: spot,
		zoom: inviteZoom,
		cooperativeGestures: true,
		attributionControl: { compact: false }
	});
	map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
	new Marker({ element: pin }).setLngLat(spot).addTo(map);
	return () => map.remove();
}
