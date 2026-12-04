export type NotFoundVariant = 'mission-failed' | 'seized' | 'off-the-map';

const variants: NotFoundVariant[] = ['mission-failed', 'seized', 'off-the-map'];

export function notFoundVariantFor(path: string): NotFoundVariant {
	let hash = 0;
	for (const character of path) hash = (hash * 31 + character.charCodeAt(0)) % 1_000_003;
	return variants[hash % variants.length];
}
