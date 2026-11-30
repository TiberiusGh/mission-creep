import { useEffect, useRef, useState } from 'react';
import { authorProfileUrl } from '../config';
import { textColorOnAccent } from '../lib/contrast';
import { distanceAwayLabel, kilometresBetween } from '../mission/distance';
import { directionsUrl, type Invite } from '../mission/invite';
import { loadInvite, type LoadedInvite } from '../mission/inviteRequests';
import type { Place } from '../mission/places';
import './App.css';
import { IconGlyph } from './IconGlyph';
import './InvitePage.css';
import { InviteMap } from './InviteMap';

type DistanceLookup =
	| { state: 'idle' }
	| { state: 'locating' }
	| { state: 'found'; label: string }
	| { state: 'failed' };

type InviteLoad = { state: 'loading' } | LoadedInvite;

export function InvitePage({ code }: { code: string | null }) {
	const load = useInviteLoad(code);

	useEffect(() => {
		document.title =
			load.state === 'found' ? `${load.invite.title} · Mission Creep` : 'Mission Creep';
	}, [load]);

	return (
		<div className="invite-backdrop">
			<InviteContent load={load} />
			<footer className="invite-status-bar">
				<a className="invite-status-bar-link" href="/">
					New mission? Make one
					<svg
						width="10"
						height="10"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2.6"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<path d="M5 12h14M13 6l6 6-6 6" />
					</svg>
				</a>
				<p className="invite-status-bar-small-print">
					Made by{' '}
					<a href={authorProfileUrl} target="_blank" rel="noreferrer">
						Tiberius
					</a>{' '}
					· Not affiliated with Rockstar Games or Take-Two Interactive.
				</p>
			</footer>
		</div>
	);
}

function useInviteLoad(code: string | null): InviteLoad {
	const [load, setLoad] = useState<InviteLoad>(
		code === null ? { state: 'missing' } : { state: 'loading' }
	);
	useEffect(() => {
		if (code === null) return;
		let cancelled = false;
		loadInvite(code).then((loaded) => {
			if (!cancelled) setLoad(loaded);
		});
		return () => {
			cancelled = true;
		};
	}, [code]);
	return load;
}

function InviteContent({ load }: { load: InviteLoad }) {
	if (load.state === 'found') return <InviteDetails invite={load.invite} />;
	if (load.state === 'loading') {
		return (
			<main className="invite-message">
				<p className="invite-briefing" role="status">
					Loading the mission…
				</p>
			</main>
		);
	}
	if (load.state === 'failed') {
		return (
			<MessagePage
				title="Couldn't load this invite"
				text="Check your connection and reload the page."
			/>
		);
	}
	return (
		<MessagePage
			title="This invite doesn't exist"
			text="It may have been deleted, or part of the link was cut off when it was copied. Ask for the link again, or make a mission of your own."
		/>
	);
}

function InviteDetails({ invite }: { invite: Invite }) {
	const [distance, setDistance] = useState<DistanceLookup>({ state: 'idle' });
	const cardRef = useRef<HTMLElement>(null);
	const pinLabel = distance.state === 'found' ? distance.label : invite.pinLabel;

	function locate() {
		setDistance({ state: 'locating' });
		navigator.geolocation.getCurrentPosition(
			(position) => setDistance({ state: 'found', label: distanceTo(invite.place, position) }),
			() => setDistance({ state: 'failed' }),
			{ timeout: 15000, maximumAge: 300000 }
		);
	}

	return (
		<main className="invite">
			<div className="invite-map-area">
				<InviteMap invite={invite} pinLabel={pinLabel} cardRef={cardRef} />
			</div>

			<section className="invite-card" ref={cardRef}>
				<div className="invite-card-bar" style={{ background: invite.accent }} />
				<div className="invite-card-body">
					<div className="invite-head">
						<InvitePortrait invite={invite} />
						<div>
							<h1 className="invite-title">{invite.title}</h1>
							{invite.tagLine !== '' && (
								<p className="invite-tag">
									<IconGlyph name={invite.tagIcon} size={15} />
									{invite.tagLine}
								</p>
							)}
						</div>
					</div>
					{invite.briefing !== '' && <p className="invite-briefing">{invite.briefing}</p>}

					<ul className="invite-details">
						{invite.pinLabel !== '' && (
							<li>
								<IconGlyph name="clock" size={18} />
								{invite.pinLabel}
							</li>
						)}
						<li>
							<IconGlyph name="place" size={18} />
							<div>
								{invite.place.name}
								<DistanceFromYou distance={distance} onLocate={locate} />
							</div>
						</li>
					</ul>

					<a
						className="primary-button invite-go"
						href={directionsUrl(invite.place)}
						target="_blank"
						rel="noreferrer"
					>
						<svg
							width="18"
							height="18"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.2"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M3 11l18-8-8 18-2-8z" />
						</svg>
						Set destination
					</a>
				</div>
			</section>
		</main>
	);
}

function DistanceFromYou({
	distance,
	onLocate
}: {
	distance: DistanceLookup;
	onLocate: () => void;
}) {
	if (distance.state === 'found') return <span className="invite-distance">{distance.label}</span>;
	if (distance.state === 'locating') return <span className="invite-distance">Finding you…</span>;
	return (
		<span className="invite-distance">
			{distance.state === 'failed' && "Couldn't get your location. "}
			<button type="button" className="text-button" onClick={onLocate}>
				{distance.state === 'failed' ? 'Try again' : 'How far is it?'}
			</button>
			<small>Your location stays on this device.</small>
		</span>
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
	return <IconGlyph name={invite.pinIcon} size={28} />;
}

function MessagePage({ title, text }: { title: string; text: string }) {
	return (
		<main className="invite-message">
			<h1 className="invite-title">{title}</h1>
			<p className="invite-briefing">{text}</p>
			<a className="primary-button invite-go" href="/">
				Make your own mission
			</a>
		</main>
	);
}

function distanceTo(place: Place, position: GeolocationPosition): string {
	return distanceAwayLabel(kilometresBetween(position.coords, place));
}
