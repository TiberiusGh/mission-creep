import { useEffect, useState } from 'react';
import { inviteLinkFor } from '../mission/invite';
import type { Mission } from '../mission/mission';

const noPhotos: readonly Uint8Array[] = [];

interface CopyAttempt {
	link: string;
	copied: boolean;
}

interface InviteLinkButtonProps {
	mission: Mission;
	photos: readonly Uint8Array[];
}

export function InviteLinkButton({ mission, photos }: InviteLinkButtonProps) {
	const [attempt, setAttempt] = useState<CopyAttempt | null>(null);
	const [includePhoto, setIncludePhoto] = useState(true);
	const link = useInviteLink(mission, includePhoto ? photos : noPhotos);

	if (mission.place === null) {
		return (
			<div className="field-group">
				<button type="button" className="secondary-button" disabled>
					Copy invite link
				</button>
				<p className="note">
					Pick a real place under Map, by searching or with Random place, to make an invite link
					with directions.
				</p>
			</div>
		);
	}

	const current = attempt !== null && attempt.link === link ? attempt : null;

	async function copy() {
		if (link === null) return;
		try {
			await navigator.clipboard.writeText(link);
			setAttempt({ link, copied: true });
		} catch {
			setAttempt({ link, copied: false });
		}
	}

	return (
		<div className="field-group">
			{photos.length > 0 && (
				<label className="check-row">
					<input
						type="checkbox"
						checked={includePhoto}
						onChange={(event) => setIncludePhoto(event.target.checked)}
					/>
					Include a small copy of my photo
				</label>
			)}
			<button type="button" className="secondary-button" disabled={link === null} onClick={copy}>
				Copy invite link
			</button>
			{current !== null && (
				<p className="note" role="status">
					{current.copied
						? 'Invite link copied. Anyone you send it to sees the mission, the map and directions. '
						: "Couldn't copy the link. Open the invite page and copy its address instead. "}
					<a href={current.link} target="_blank" rel="noreferrer">
						Open the invite page
					</a>
				</p>
			)}
		</div>
	);
}

function useInviteLink(mission: Mission, photos: readonly Uint8Array[]): string | null {
	const [link, setLink] = useState<string | null>(null);
	useEffect(() => {
		const place = mission.place;
		if (place === null) return;
		let cancelled = false;
		inviteLinkFor(mission, place, window.location.href, photos).then((made) => {
			if (!cancelled) setLink(made);
		});
		return () => {
			cancelled = true;
		};
	}, [mission, photos]);
	return mission.place === null ? null : link;
}
