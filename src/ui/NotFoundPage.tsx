import { useEffect, useState } from 'react';
import type { Invite } from '../mission/invite';
import { randomPlaceOtherThan, type Place } from '../mission/places';
import { ButtonGlyph } from './ButtonGlyph';
import './InvitePage.css';
import { InviteMap } from './InviteMap';
import { InviteTopBar } from './InviteTopBar';
import { MapCredit } from './MapCredit';
import { MissionCard } from './MissionCard';
import { useGamepad } from './useGamepad';

type Subject = 'invite' | 'page';
type Variant = 'mission-failed' | 'seized' | 'off-the-map';

const variants: Variant[] = ['mission-failed', 'seized', 'off-the-map'];
const offTheMapZoomOut = 8;
const missionPink = '#F078A8';

const promptLabels: Record<Variant, string> = {
	'mission-failed': 'New mission',
	seized: 'Make your own',
	'off-the-map': 'Back to the editor'
};

export function NotFoundPage({ subject }: { subject: Subject }) {
	return (
		<div className="invite-backdrop">
			<InviteTopBar />
			<NotFound subject={subject} />
		</div>
	);
}

export function NotFound({ subject }: { subject: Subject }) {
	const [variant] = useState(randomVariant);
	const [place] = useState(() => randomPlaceOtherThan(null));
	const [cardShown, setCardShown] = useState(true);
	const invite = mapInviteFor(variant, place, subject);
	useNotFoundPageMeta();
	const layout = useGamepad((button) => {
		if (button === 'top') window.location.assign('/');
	});

	return (
		<main className={`invite not-found not-found-${variant}`}>
			<div className="invite-map-screen">
				<InviteMap
					invite={invite}
					locked={false}
					card={
						<NotFoundCard variant={variant} invite={invite} subject={subject} shown={cardShown} />
					}
					cardShown={cardShown}
					setCardShown={setCardShown}
					zoomedOutBy={variant === 'off-the-map' ? offTheMapZoomOut : 0}
				/>
				{variant === 'mission-failed' && <MissionFailed subject={subject} />}
				<nav aria-label="Map actions" className="map-prompts">
					<a className="map-prompt" href="/">
						{promptLabels[variant]}
						<ButtonGlyph button="top" layout={layout} />
					</a>
				</nav>
				<MapCredit inert={false} />
			</div>
		</main>
	);
}

function randomVariant(): Variant {
	return variants[Math.floor(Math.random() * variants.length)];
}

function useNotFoundPageMeta() {
	useEffect(() => {
		document.title = 'Not found · Mission Creep';
		const noIndex = document.createElement('meta');
		noIndex.name = 'robots';
		noIndex.content = 'noindex';
		document.head.append(noIndex);
		return () => noIndex.remove();
	}, []);
}

function mapInviteFor(variant: Variant, place: Place, subject: Subject): Invite {
	return {
		title: 'Off the map',
		tagIcon: 'info',
		tagLine: subject === 'invite' ? 'Invite not found' : 'Page not found',
		briefing: offTheMapBriefing(subject),
		pinStyle: 'initials',
		pinInitials: '?',
		pinIcon: 'question',
		pinLabel: variant === 'seized' ? 'Case #404' : '404',
		accent: missionPink,
		mapTheme: variant === 'seized' ? 'day' : 'night',
		place,
		photoUrl: null
	};
}

function offTheMapBriefing(subject: Subject): string {
	if (subject === 'invite') {
		return 'This mission could not be found. It was deleted, or the link got cut off on the way. Head back to the editor and make one of your own.';
	}
	return "There's nothing at this address. Not even a side mission. Head back to the editor and make one of your own.";
}

interface NotFoundCardProps {
	variant: Variant;
	invite: Invite;
	subject: Subject;
	shown: boolean;
}

function NotFoundCard({ variant, invite, subject, shown }: NotFoundCardProps) {
	if (variant === 'seized') return <SeizedCard subject={subject} shown={shown} />;
	return <MissionCard invite={invite} shown={shown} />;
}

function MissionFailed({ subject }: { subject: Subject }) {
	return (
		<div className="mission-failed">
			<h1 className="mission-failed-title">Mission failed</h1>
			<div className="mission-failed-rule" />
			<p className="mission-failed-reason">
				{subject === 'invite'
					? 'The invite was deleted, or the link got cut off on its way to you.'
					: "There's nothing at this address."}
			</p>
			<p className="mission-failed-hint">
				{subject === 'invite'
					? 'Ask for the link again, or start a mission of your own.'
					: 'Check the link, or start a mission of your own.'}
			</p>
		</div>
	);
}

function SeizedCard({ subject, shown }: { subject: Subject; shown: boolean }) {
	return (
		<section
			id="invite-mission-card"
			className={shown ? 'invite-card seized-card' : 'invite-card seized-card invite-card-hidden'}
			aria-label="Seized"
		>
			<div className="invite-card-bar seized-bar" />
			<div className="invite-card-body">
				<div className="invite-card-head">
					<div className="invite-portrait seized-portrait">?</div>
					<h1 className="invite-card-title">[Redacted]</h1>
				</div>
				<p className="invite-card-briefing">
					This {subject} has been seized by the Federal Bureau of Invitations.{' '}
					<Redacted letters={9} /> <Redacted letters={5} /> <Redacted letters={12} />{' '}
					<Redacted letters={7} />. Nothing to see here.
				</p>
				<p className="visually-hidden">
					{subject === 'invite' ? "This invite doesn't exist." : "This page doesn't exist."}
				</p>
			</div>
			<div className="seized-stamp" aria-hidden="true">
				Seized
				<span>Federal Bureau of Invitations</span>
			</div>
		</section>
	);
}

function Redacted({ letters }: { letters: number }) {
	return (
		<span className="redacted" aria-hidden="true">
			{'x'.repeat(letters)}
		</span>
	);
}
