import { useState } from 'react';
import { inviteLinkFor } from '../mission/invite';
import type { Mission } from '../mission/mission';

interface CopyAttempt {
	link: string;
	copied: boolean;
}

export function InviteLinkButton({ mission }: { mission: Mission }) {
	const [attempt, setAttempt] = useState<CopyAttempt | null>(null);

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

	const link = inviteLinkFor(mission, mission.place, window.location.href);
	const current = attempt?.link === link ? attempt : null;

	async function copy() {
		try {
			await navigator.clipboard.writeText(link);
			setAttempt({ link, copied: true });
		} catch {
			setAttempt({ link, copied: false });
		}
	}

	return (
		<div className="field-group">
			<button type="button" className="secondary-button" onClick={copy}>
				Copy invite link
			</button>
			{current !== null && (
				<p className="note" role="status">
					{current.copied
						? 'Invite link copied. Anyone you send it to sees the mission, the map and directions. '
						: "Couldn't copy the link. Open the invite page and copy its address instead. "}
					<a href={link} target="_blank" rel="noreferrer">
						Open the invite page
					</a>
				</p>
			)}
		</div>
	);
}
