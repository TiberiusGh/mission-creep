import { useState, type MouseEvent, type RefObject } from 'react';
import type { Place } from '../mission/places';
import type { Creation } from './useInviteLink';

interface InviteSheetProps {
	dialogRef: RefObject<HTMLDialogElement | null>;
	place: Place | null;
	hasPhoto: boolean;
	missionTitle: string;
	creation: Creation | null;
	onRetry: () => void;
	onPickPlace: () => void;
}

export function InviteSheet({
	dialogRef,
	place,
	hasPhoto,
	missionTitle,
	creation,
	onRetry,
	onPickPlace
}: InviteSheetProps) {
	function close() {
		dialogRef.current?.close();
	}

	return (
		<dialog
			ref={dialogRef}
			className="invite-sheet"
			aria-labelledby="invite-sheet-title"
			onClick={closeOnBackdropClick}
		>
			<div className="invite-sheet-body">
				<div className="invite-sheet-head">
					<h2 id="invite-sheet-title" className="invite-sheet-title">
						Invite link
					</h2>
					<button type="button" className="invite-sheet-close" aria-label="Close" onClick={close}>
						<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
							<path
								d="M6 6l12 12 M18 6L6 18"
								fill="none"
								stroke="currentColor"
								strokeWidth="2.2"
								strokeLinecap="round"
							/>
						</svg>
					</button>
				</div>
				{place === null ? (
					<PlaceNeeded
						onPickPlace={() => {
							close();
							onPickPlace();
						}}
					/>
				) : (
					<>
						<p className="note">
							Anyone with this link sees the mission, the map{hasPhoto ? ', your photo' : ''} and
							directions to {place.name}.
						</p>
						<CreationResult creation={creation} missionTitle={missionTitle} onRetry={onRetry} />
					</>
				)}
			</div>
		</dialog>
	);
}

function PlaceNeeded({ onPickPlace }: { onPickPlace: () => void }) {
	return (
		<>
			<p className="note">
				Invite links give your friends directions, so they need a real place. Search for one under
				Map, or try Random place.
			</p>
			<button type="button" className="primary-button" onClick={onPickPlace}>
				Pick a place
			</button>
		</>
	);
}

interface CreationResultProps {
	creation: Creation | null;
	missionTitle: string;
	onRetry: () => void;
}

function CreationResult({ creation, missionTitle, onRetry }: CreationResultProps) {
	if (creation === null || creation.state === 'saving') {
		return (
			<p className="invite-sheet-status" role="status">
				Creating your link…
			</p>
		);
	}
	if (creation.state === 'saved') {
		return <SavedLink key={creation.link} link={creation.link} missionTitle={missionTitle} />;
	}
	return (
		<>
			<p className="invite-sheet-status" role="status">
				{creationProblem(creation.state)}
			</p>
			<button type="button" className="primary-button" onClick={onRetry}>
				Try again
			</button>
		</>
	);
}

function SavedLink({ link, missionTitle }: { link: string; missionTitle: string }) {
	const [copied, setCopied] = useState(false);

	async function copy() {
		await navigator.clipboard.writeText(link);
		setCopied(true);
	}

	return (
		<>
			<div className="search-row">
				<input
					className="text-input"
					type="text"
					readOnly
					aria-label="Invite link"
					value={link}
					onFocus={(event) => event.target.select()}
				/>
				<button type="button" className="option-button search-button" onClick={copy}>
					{copied ? 'Copied' : 'Copy'}
				</button>
			</div>
			<div className="invite-sheet-actions">
				{browserCanShareLinks() && (
					<button
						type="button"
						className="primary-button"
						onClick={() => shareLink(link, missionTitle)}
					>
						Share link
					</button>
				)}
				<a className="secondary-button" href={link} target="_blank" rel="noreferrer">
					Open the invite
					<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
						<path
							d="M7 17L17 7M9 7h8v8"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.4"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				</a>
			</div>
		</>
	);
}

function closeOnBackdropClick(event: MouseEvent<HTMLDialogElement>) {
	if (event.target === event.currentTarget) event.currentTarget.close();
}

function browserCanShareLinks(): boolean {
	return typeof navigator.share === 'function';
}

async function shareLink(link: string, title: string) {
	try {
		await navigator.share({ url: link, title });
	} catch {
		return;
	}
}

function creationProblem(state: 'too-many' | 'failed'): string {
	if (state === 'too-many') return 'Too many invites at once. Wait a minute and try again.';
	return "Couldn't create the invite link. Check your connection and try again.";
}
