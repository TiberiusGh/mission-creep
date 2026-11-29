import { describe, expect, it } from 'vitest';
import { slug } from './slug';

describe('slug', () => {
	it('lowercases words and joins them with dashes', () => {
		expect(slug('Meet Tiberius')).toBe('meet-tiberius');
	});

	it('drops punctuation and surrounding spaces', () => {
		expect(slug('  THE FIKA HEIST!! ')).toBe('the-fika-heist');
	});

	it('turns accented letters into plain ones', () => {
		expect(slug('Möte på torget')).toBe('mote-pa-torget');
		expect(slug('Întâlnire în parc')).toBe('intalnire-in-parc');
	});

	it('falls back to "mission" when nothing usable is left', () => {
		expect(slug('')).toBe('mission');
		expect(slug('!!!')).toBe('mission');
	});
});
