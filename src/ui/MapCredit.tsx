import { watermarkText } from '../config';

export function MapCredit({ inert }: { inert: boolean }) {
	return (
		<p className="invite-map-credit" inert={inert}>
			{watermarkText} ·{' '}
			<a href="https://openfreemap.org" target="_blank" rel="noreferrer">
				OpenFreeMap
			</a>{' '}
			<a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">
				© OpenMapTiles
			</a>{' '}
			<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
				© OpenStreetMap contributors
			</a>
		</p>
	);
}
