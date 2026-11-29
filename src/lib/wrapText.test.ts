import { describe, expect, it } from 'vitest';
import { wrapText } from './wrapText';

const oneUnitPerCharacter = (text: string) => text.length;

describe('wrapText', () => {
	it('returns no lines for blank text', () => {
		expect(wrapText('   ', 10, oneUnitPerCharacter, 3)).toEqual([]);
	});

	it('keeps text that fits on one line', () => {
		expect(wrapText('Bring snacks', 20, oneUnitPerCharacter, 3)).toEqual(['Bring snacks']);
	});

	it('wraps at word boundaries', () => {
		expect(wrapText('Get in get the milk get out', 12, oneUnitPerCharacter, 5)).toEqual([
			'Get in get',
			'the milk get',
			'out'
		]);
	});

	it('treats line breaks and repeated spaces as single spaces', () => {
		expect(wrapText('Get in\n\nget   out', 20, oneUnitPerCharacter, 3)).toEqual(['Get in get out']);
	});

	it('breaks a word that is wider than the line', () => {
		expect(wrapText('ABCDEFGHIJ', 4, oneUnitPerCharacter, 5)).toEqual(['ABCD', 'EFGH', 'IJ']);
	});

	it('clamps to the line limit and ends the last line with an ellipsis that fits', () => {
		const lines = wrapText('one two three four five six', 9, oneUnitPerCharacter, 2);
		expect(lines).toEqual(['one two', 'three…']);
		expect(lines.every((line) => line.length <= 9)).toBe(true);
	});
});
