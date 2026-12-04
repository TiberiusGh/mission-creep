import { isRecord } from '../lib/isRecord';
import { inviteMissionFrom, inviteMissionOf, type Invite } from './invite';
import { invitePath, isInviteCode } from './inviteCode';
import type { Mission } from './mission';
import type { Place } from './places';

export type SavedInvite =
	{ state: 'saved'; link: string } | { state: 'too-many' } | { state: 'failed' };
export type LoadedInvite =
	{ state: 'found'; invite: Invite } | { state: 'missing' } | { state: 'failed' };

export async function saveInvite(
	mission: Mission,
	place: Place,
	photo: Uint8Array | null,
	preview: Blob | null,
	pageUrl: string
): Promise<SavedInvite> {
	const form = new FormData();
	form.set('mission', JSON.stringify(inviteMissionOf(mission, place)));
	if (photo !== null) form.set('photo', new Blob([photo.slice()]));
	if (preview !== null) form.set('preview', preview);
	try {
		const response = await fetch('/api/invites', { method: 'POST', body: form });
		if (response.status === 429) return { state: 'too-many' };
		if (!response.ok) return { state: 'failed' };
		const body: unknown = await response.json();
		if (!isRecord(body) || typeof body.code !== 'string' || !isInviteCode(body.code)) {
			return { state: 'failed' };
		}
		return { state: 'saved', link: new URL(invitePath(body.code), pageUrl).toString() };
	} catch {
		return { state: 'failed' };
	}
}

export async function loadInvite(code: string): Promise<LoadedInvite> {
	try {
		const response = await fetch(`/api/invites/${code}`);
		if (response.status === 404) return { state: 'missing' };
		if (!response.ok) return { state: 'failed' };
		const invite = inviteFromResponse(await response.json(), code);
		return invite === null ? { state: 'failed' } : { state: 'found', invite };
	} catch {
		return { state: 'failed' };
	}
}

function inviteFromResponse(body: unknown, code: string): Invite | null {
	if (!isRecord(body)) return null;
	const mission = inviteMissionFrom(body.mission);
	if (mission === null) return null;
	return { ...mission, photoUrl: body.hasPhoto === true ? `/api/invites/${code}/photo` : null };
}
