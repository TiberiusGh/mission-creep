import { describe, expect, it } from 'vitest';
import { notFoundVariantFor } from './notFound';

describe('notFoundVariantFor', () => {
	it('always gives the same link the same version', () => {
		const path = '/i/AAAAAAAAAAAAAAAAAAAAAA';
		expect(notFoundVariantFor(path)).toBe(notFoundVariantFor(path));
	});

	it('spreads different links over all three versions', () => {
		const paths = Array.from({ length: 30 }, (_, index) => `/i/broken-link-${index}`);
		const variants = new Set(paths.map(notFoundVariantFor));
		expect(variants).toEqual(new Set(['mission-failed', 'seized', 'off-the-map']));
	});
});
