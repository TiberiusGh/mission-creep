import { useEffect, useState } from 'react';
import { textColorOnAccent } from '../lib/contrast';
import { distanceAwayLabel, kilometresBetween } from '../mission/distance';
import { directionsUrl, type Invite } from '../mission/invite';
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

export function InvitePage({ invite }: { invite: Invite | null }) {
	useEffect(() => {
		document.title = invite === null ? 'Mission Creep' : `${invite.title} · Mission Creep`;
	}, [invite]);

	return (
		<div className="invite-backdrop">
			{invite === null ? <BrokenInvite /> : <InviteDetails invite={invite} />}
			<footer className="site-footer">
				Not affiliated with Rockstar Games or Take-Two Interactive.
			</footer>
		</div>
	);
}

function InviteDetails({ invite }: { invite: Invite }) {
	const [distance, setDistance] = useState<DistanceLookup>({ state: 'idle' });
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
				<InviteMap invite={invite} pinLabel={pinLabel} />
			</div>

			<section className="invite-sheet">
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
				<a className="invite-own" href="/">
					Make your own mission →
				</a>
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
	if (invite.photo !== null)
		return <img className="invite-portrait-photo" src={invite.photo} alt="" />;
	if (invite.pinStyle === 'initials') return invite.pinInitials;
	return <IconGlyph name={invite.pinIcon} size={28} />;
}

function BrokenInvite() {
	return (
		<main className="invite invite-broken">
			<h1 className="invite-title">This invite link is broken</h1>
			<p className="invite-briefing">
				Part of it may have been cut off when it was copied. Ask for the link again, or make a
				mission of your own.
			</p>
			<a className="primary-button invite-go" href="/">
				Make your own mission
			</a>
		</main>
	);
}

function distanceTo(place: Place, position: GeolocationPosition): string {
	return distanceAwayLabel(kilometresBetween(position.coords, place));
}
