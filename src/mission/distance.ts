interface Position {
	latitude: number;
	longitude: number;
}

const earthRadiusKilometres = 6371;

export function kilometresBetween(from: Position, to: Position): number {
	const latitudeChange = radians(to.latitude - from.latitude);
	const longitudeChange = radians(to.longitude - from.longitude);
	const halfChord =
		Math.sin(latitudeChange / 2) ** 2 +
		Math.cos(radians(from.latitude)) *
			Math.cos(radians(to.latitude)) *
			Math.sin(longitudeChange / 2) ** 2;
	return 2 * earthRadiusKilometres * Math.asin(Math.sqrt(halfChord));
}

export function distanceAwayLabel(kilometres: number): string {
	if (kilometres < 1) return `${Math.max(10, Math.round(kilometres * 100) * 10)} m away`;
	if (kilometres < 10) return `${kilometres.toFixed(1)} km away`;
	return `${Math.round(kilometres).toLocaleString('en')} km away`;
}

function radians(degrees: number): number {
	return (degrees * Math.PI) / 180;
}
