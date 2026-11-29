const fallbackSlug = 'mission';

export function slug(text: string): string {
	const result = text
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	if (result === '') return fallbackSlug;
	return result;
}
