import { describe, expect, it } from 'vitest';
import {
	inviteCodeFromPath,
	invitePath,
	isInviteCode,
	isInvitePath,
	newInviteCode
} from './inviteCode';

describe('newInviteCode', () => {
	it('makes 22 URL-safe characters', () => {
		expect(newInviteCode()).toMatch(/^[A-Za-z0-9_-]{22}$/);
	});

	it('never repeats in practice', () => {
		const codes = new Set(Array.from({ length: 1000 }, newInviteCode));
		expect(codes.size).toBe(1000);
	});
});

describe('isInviteCode', () => {
	it('accepts only codes the server could have made', () => {
		expect(isInviteCode(newInviteCode())).toBe(true);
		expect(isInviteCode('1')).toBe(false);
		expect(isInviteCode('../../etc/passwd/xxxxxxx')).toBe(false);
		expect(isInviteCode('k3Fq9xT2pLmZa8Rw0bYc1Q!')).toBe(false);
	});
});

describe('invite paths', () => {
	it('reads the code from a short link path', () => {
		const code = newInviteCode();
		expect(inviteCodeFromPath(invitePath(code))).toBe(code);
		expect(inviteCodeFromPath(`${invitePath(code)}/`)).toBe(code);
	});

	it('recognises a damaged invite path, so it can say the link is broken', () => {
		expect(isInvitePath('/i/too-short')).toBe(true);
		expect(inviteCodeFromPath('/i/too-short')).toBeNull();
	});

	it('leaves other pages alone', () => {
		expect(isInvitePath('/')).toBe(false);
		expect(isInvitePath('/invite')).toBe(false);
	});
});
