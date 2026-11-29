import { describe, expect, it } from 'vitest';
import { textColorOnAccent } from './contrast';

describe('textColorOnAccent', () => {
	it('uses white text on the default pink accent', () => {
		expect(textColorOnAccent('#DB2777')).toBe('#FFFFFF');
	});

	it('uses dark text on the orange accent', () => {
		expect(textColorOnAccent('#EA580C')).toBe('#14110F');
	});

	it('uses white text on the violet accent', () => {
		expect(textColorOnAccent('#7C3AED')).toBe('#FFFFFF');
	});

	it('uses dark text on white and white text on black', () => {
		expect(textColorOnAccent('#FFFFFF')).toBe('#14110F');
		expect(textColorOnAccent('#000000')).toBe('#FFFFFF');
	});
});
