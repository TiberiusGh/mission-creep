export interface Place {
	name: string;
	latitude: number;
	longitude: number;
}

export const randomPlaces: Place[] = [
	{ name: 'Miami Beach, Florida', latitude: 25.7906, longitude: -80.13 },
	{ name: 'Key West, Florida', latitude: 24.5557, longitude: -81.7826 },
	{ name: 'Key Biscayne, Florida', latitude: 25.6935, longitude: -80.1628 },
	{ name: 'Fort Lauderdale, Florida', latitude: 26.1189, longitude: -80.1046 },
	{ name: 'Clearwater Beach, Florida', latitude: 27.9772, longitude: -82.8276 },
	{ name: 'Santa Monica, California', latitude: 34.01, longitude: -118.496 },
	{ name: 'Venice Beach, California', latitude: 33.985, longitude: -118.4695 },
	{ name: 'Waikiki, Honolulu', latitude: 21.2793, longitude: -157.8292 },
	{ name: 'Copacabana, Rio de Janeiro', latitude: -22.9711, longitude: -43.1822 },
	{ name: 'Barceloneta, Barcelona', latitude: 41.3784, longitude: 2.1925 },
	{ name: 'Nice, France', latitude: 43.695, longitude: 7.265 },
	{ name: 'Cascais, Portugal', latitude: 38.6979, longitude: -9.4215 },
	{ name: 'Bondi Beach, Sydney', latitude: -33.8915, longitude: 151.2767 },
	{ name: 'Camps Bay, Cape Town', latitude: -33.95, longitude: 18.378 },
	{ name: 'Kalmar, Sweden', latitude: 56.6616, longitude: 16.3616 },
	{ name: 'Gamla stan, Stockholm', latitude: 59.3251, longitude: 18.0711 }
];

export const spawnPointName = 'your spawn point';

export function spawnPointAt(coordinates: { latitude: number; longitude: number }): Place {
	return { name: spawnPointName, latitude: coordinates.latitude, longitude: coordinates.longitude };
}

export function randomPlaceOtherThan(
	current: Place | null,
	random: () => number = Math.random
): Place {
	const choices = randomPlaces.filter((place) => place.name !== current?.name);
	return choices[Math.floor(random() * choices.length)];
}
