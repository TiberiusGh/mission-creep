import { useRef } from 'react';
import type { Mission } from '../mission/mission';
import { InviteSheet } from './InviteSheet';
import { useInviteLink } from './useInviteLink';

interface ActionBarProps {
	mission: Mission;
	photo: Uint8Array | null;
	canShare: boolean;
	onShare: () => void;
	onDownload: () => void;
	onNeedPlace: () => void;
}

export function ActionBar({
	mission,
	photo,
	canShare,
	onShare,
	onDownload,
	onNeedPlace
}: ActionBarProps) {
	const inviteSheet = useRef<HTMLDialogElement>(null);
	const invite = useInviteLink(mission, photo);

	function openInviteSheet() {
		inviteSheet.current?.showModal();
		invite.createIfNeeded();
	}

	return (
		<>
			<div className="action-bar">
				{canShare ? (
					<>
						<button type="button" className="primary-button" onClick={onShare}>
							Share
						</button>
						<button
							type="button"
							className="secondary-button save-button"
							aria-label="Save the image"
							title="Save the image"
							onClick={onDownload}
						>
							<SaveIcon />
						</button>
					</>
				) : (
					<button type="button" className="primary-button" onClick={onDownload}>
						Save image
					</button>
				)}
				<button type="button" className="secondary-button" onClick={openInviteSheet}>
					Invite link
				</button>
			</div>
			<InviteSheet
				dialogRef={inviteSheet}
				place={mission.place}
				hasPhoto={photo !== null}
				missionTitle={mission.title}
				creation={invite.creation}
				onRetry={invite.createIfNeeded}
				onPickPlace={onNeedPlace}
			/>
		</>
	);
}

function SaveIcon() {
	return (
		<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
			<path
				d="M12 4v11 M7 10l5 5 5-5 M5 20h14"
				fill="none"
				stroke="currentColor"
				strokeWidth="2.2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}
