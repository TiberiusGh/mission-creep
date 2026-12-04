import type { Cheat } from '../mission/cheats';
import bankIconUrl from '../render/hud/app-buckme.png';
import cashIconUrl from '../render/hud/pocket-cash.png';
import starIconUrl from '../render/hud/wanted-stars-hollow.png';
import { paydayRows, wantedStars } from '../render/layout';

const hudIconUrls = { bank: bankIconUrl, cash: cashIconUrl, star: starIconUrl };

export function CheatHud({ cheat }: { cheat: Cheat | null }) {
	if (cheat === null) return null;
	if (cheat === 'fbi') {
		return (
			<div
				className="cheat-hud"
				role="img"
				aria-label="Wanted by the Federal Bureau of Invitations"
			>
				<div className="cheat-hud-stars">
					{Array.from({ length: wantedStars }, (_, index) => (
						<img key={index} src={starIconUrl} alt="" />
					))}
				</div>
			</div>
		);
	}
	const amounts = paydayRows.map((row) => row.amount).join(' and ');
	return (
		<div className="cheat-hud" role="img" aria-label={`Money: ${amounts}`}>
			{paydayRows.map((row) => (
				<p key={row.amount} className="cheat-hud-row">
					{row.amount}
					<img src={hudIconUrls[row.icon]} alt="" />
				</p>
			))}
		</div>
	);
}

export function CardCheatRow({ cheat }: { cheat: Cheat | null }) {
	if (cheat === null) return null;
	if (cheat === 'fbi') {
		return (
			<p
				className="invite-card-cheat invite-card-cheat-stars"
				aria-label="Wanted by the Federal Bureau of Invitations"
			>
				{Array.from({ length: wantedStars }, (_, index) => (
					<img key={index} src={starIconUrl} alt="" />
				))}
			</p>
		);
	}
	return (
		<p className="invite-card-cheat">
			{paydayRows.map((row) => (
				<span key={row.amount} className="invite-card-cheat-amount">
					{row.amount}
					<img src={hudIconUrls[row.icon]} alt="" />
				</span>
			))}
		</p>
	);
}
