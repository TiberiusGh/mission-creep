import { describe, expect, it } from 'vitest';
import { cheatAtEndOf, cheatNamed, isCheat, toggledCheat } from './cheats';

describe('cheatNamed', () => {
	it('reads a cheat in any case, with spaces around it', () => {
		expect(cheatNamed('PAYDAY')).toBe('payday');
		expect(cheatNamed('  fbi ')).toBe('fbi');
	});

	it('gives nothing for anything else', () => {
		expect(cheatNamed('pay day')).toBeNull();
		expect(cheatNamed('')).toBeNull();
	});
});

describe('cheatAtEndOf', () => {
	it('finds a cheat at the end of whatever was typed before it', () => {
		expect(cheatAtEndOf('xyzPayDay')).toBe('payday');
		expect(cheatAtEndOf('qfbi')).toBe('fbi');
	});

	it('waits until the whole word is typed', () => {
		expect(cheatAtEndOf('payda')).toBeNull();
	});
});

describe('toggledCheat', () => {
	it('switches a cheat on, and off again when typed a second time', () => {
		expect(toggledCheat(null, 'payday')).toBe('payday');
		expect(toggledCheat('payday', 'payday')).toBeNull();
	});

	it('replaces the active cheat with another one', () => {
		expect(toggledCheat('payday', 'fbi')).toBe('fbi');
	});
});

describe('isCheat', () => {
	it('accepts only the known cheats', () => {
		expect(isCheat('fbi')).toBe(true);
		expect(isCheat('FBI')).toBe(false);
		expect(isCheat(null)).toBe(false);
	});
});
