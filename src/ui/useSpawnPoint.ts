import { useState } from 'react';
import { spawnPointAt, type Place } from '../mission/places';

type Locating = 'idle' | 'locating' | 'failed';

export function useSpawnPoint(onFound: (place: Place) => void) {
	const [locating, setLocating] = useState<Locating>('idle');

	function locate() {
		setLocating('locating');
		navigator.geolocation.getCurrentPosition(
			(position) => {
				setLocating('idle');
				onFound(spawnPointAt(position.coords));
			},
			() => setLocating('failed'),
			{ enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
		);
	}

	return { locating, locate };
}
