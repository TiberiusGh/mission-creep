import { describe, expect, it } from 'vitest';
import { accentPresets } from '../mission/mission';
import { textColorOnAccent } from './contrast';

describe('textColorOnAccent', () => {
	it.each(accentPresets.map((preset) => [preset.name, preset.hex]))(
		'uses dark text on the %s mission colour',
		(_name, hex) => {
			expect(textColorOnAccent(hex)).toBe('#14110F');
		}
	);

	it('uses white text on a deep violet', () => {
		expect(textColorOnAccent('#7C3AED')).toBe('#FFFFFF');
	});

	it('uses dark text on white and white text on black', () => {
		expect(textColorOnAccent('#FFFFFF')).toBe('#14110F');
		expect(textColorOnAccent('#000000')).toBe('#FFFFFF');
	});
});
