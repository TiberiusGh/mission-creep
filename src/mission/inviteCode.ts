const codeBytes = 16;
const codePattern = /^[A-Za-z0-9_-]{22}$/;
const invitePathPattern = /^\/i\/([^/]*)\/?$/;

export function newInviteCode(): string {
	const bytes = crypto.getRandomValues(new Uint8Array(codeBytes));
	const base64 = btoa(String.fromCharCode(...bytes));
	return base64.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export function isInviteCode(text: string): boolean {
	return codePattern.test(text);
}

export function isInvitePath(pathname: string): boolean {
	return invitePathPattern.test(pathname);
}

export function inviteCodeFromPath(pathname: string): string | null {
	const code = invitePathPattern.exec(pathname)?.[1];
	if (code === undefined || !isInviteCode(code)) return null;
	return code;
}

export function invitePath(code: string): string {
	return `/i/${code}`;
}
