import { useState } from 'react';
import { contactEmail } from '../config';
import { inviteMissionOf } from '../mission/invite';
import { saveInvite, type SavedInvite } from '../mission/inviteRequests';
import type { Mission } from '../mission/mission';

type Creation = { state: 'saving' } | SavedInvite;

interface CreationFor {
	snapshot: string;
	photo: Uint8Array | null;
	creation: Creation;
}

interface InviteLinkButtonProps {
	mission: Mission;
	photo: Uint8Array | null;
}

export function InviteLinkButton({ mission, photo }: InviteLinkButtonProps) {
	const [latest, setLatest] = useState<CreationFor | null>(null);
	const [copiedLink, setCopiedLink] = useState<string | null>(null);
	const place = mission.place;

	if (place === null) {
		return (
			<div className="field-group">
				<button type="button" className="secondary-button" disabled>
					Create invite link
				</button>
				<p className="note">
					Pick a real place under Map, by searching or with Random place, to make an invite link
					with directions.
				</p>
			</div>
		);
	}

	const snapshot = JSON.stringify(inviteMissionOf(mission, place));
	const creation =
		latest !== null && latest.snapshot === snapshot && latest.photo === photo
			? latest.creation
			: null;

	async function create() {
		if (place === null) return;
		setLatest({ snapshot, photo, creation: { state: 'saving' } });
		const saved = await saveInvite(mission, place, photo, window.location.href);
		setLatest({ snapshot, photo, creation: saved });
	}

	async function copy(link: string) {
		await navigator.clipboard.writeText(link);
		setCopiedLink(link);
	}

	if (creation?.state === 'saved') {
		return (
			<div className="field-group">
				<div className="search-row">
					<input
						className="text-input"
						type="text"
						readOnly
						aria-label="Invite link"
						value={creation.link}
						onFocus={(event) => event.target.select()}
					/>
					<button
						type="button"
						className="option-button search-button"
						onClick={() => copy(creation.link)}
					>
						{copiedLink === creation.link ? 'Copied' : 'Copy'}
					</button>
				</div>
				<p className="note" role="status">
					Anyone with this link sees the mission, the map{photo === null ? '' : ', your photo'} and
					directions.{' '}
					<a href={creation.link} target="_blank" rel="noreferrer">
						Open the invite page
					</a>
				</p>
			</div>
		);
	}

	return (
		<div className="field-group">
			<button
				type="button"
				className="secondary-button"
				disabled={creation?.state === 'saving'}
				onClick={create}
			>
				{creation?.state === 'saving' ? 'Creating…' : 'Create invite link'}
			</button>
			{creation !== null && creation.state !== 'saving' && (
				<p className="note" role="status">
					{creationProblem(creation.state)}
				</p>
			)}
			{creation === null && (
				<p className="note">
					The mission{photo === null ? '' : ', your photo'} and the place are saved so the link
					works. To have an invite deleted, email{' '}
					<a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
				</p>
			)}
		</div>
	);
}

function creationProblem(state: 'too-many' | 'failed'): string {
	if (state === 'too-many') return 'Too many invites at once. Wait a minute and try again.';
	return "Couldn't create the invite link. Check your connection and try again.";
}
