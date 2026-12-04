import { textColorOnAccent } from '../lib/contrast';
import type { Invite } from '../mission/invite';
import { CardCheatRow } from './CheatHud';
import { IconGlyph } from './IconGlyph';

export function MissionCard({ invite, shown }: { invite: Invite; shown: boolean }) {
	return (
		<section
			id="invite-mission-card"
			className={shown ? 'invite-card' : 'invite-card invite-card-hidden'}
			aria-label="Mission"
		>
			<div className="accent-bar" style={{ background: invite.accent }} />
			<div className="invite-card-body">
				<div className="invite-card-head">
					<InvitePortrait invite={invite} />
					<h1 className="invite-card-title">{invite.title}</h1>
				</div>
				{invite.tagLine !== '' && (
					<p className="invite-card-tag">
						<IconGlyph name={invite.tagIcon} size={13} />
						{invite.tagLine}
					</p>
				)}
				{invite.briefing !== '' && <p className="invite-card-briefing">{invite.briefing}</p>}
				<CardCheatRow cheat={invite.cheat} />
			</div>
		</section>
	);
}

function InvitePortrait({ invite }: { invite: Invite }) {
	const color = textColorOnAccent(invite.accent);
	return (
		<div className="invite-portrait" style={{ background: invite.accent, color }}>
			<PortraitContent invite={invite} />
		</div>
	);
}

function PortraitContent({ invite }: { invite: Invite }) {
	if (invite.photoUrl !== null) {
		return <img className="invite-portrait-photo" src={invite.photoUrl} alt="" />;
	}
	if (invite.pinStyle === 'initials') return invite.pinInitials;
	return <IconGlyph name={invite.pinIcon} size={20} />;
}
