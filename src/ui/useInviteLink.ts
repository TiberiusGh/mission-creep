import { useState } from 'react';
import { inviteMissionOf } from '../mission/invite';
import { saveInvite, type SavedInvite } from '../mission/inviteRequests';
import type { Mission } from '../mission/mission';
import { linkPreviewOf } from './linkPreview';

export type Creation = { state: 'saving' } | SavedInvite;

interface CreationFor {
	snapshot: string;
	photo: Uint8Array | null;
	creation: Creation;
}

export function useInviteLink(mission: Mission, photo: Uint8Array | null) {
	const [latest, setLatest] = useState<CreationFor | null>(null);
	const place = mission.place;
	const snapshot = place === null ? null : JSON.stringify(inviteMissionOf(mission, place));
	const creation =
		latest !== null && latest.snapshot === snapshot && latest.photo === photo
			? latest.creation
			: null;

	async function createIfNeeded() {
		if (place === null || snapshot === null) return;
		if (creation?.state === 'saving' || creation?.state === 'saved') return;
		setLatest({ snapshot, photo, creation: { state: 'saving' } });
		const preview = await linkPreviewOf(mission, place, photo);
		const saved = await saveInvite(mission, place, photo, preview, window.location.href);
		setLatest({ snapshot, photo, creation: saved });
	}

	return { creation, createIfNeeded };
}
