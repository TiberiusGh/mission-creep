import { Suspense, use, useEffect, useRef, useState } from 'react';
import { contactEmail, linkedInProfileUrl } from '../config';
import { distanceAwayLabel, kilometresBetween } from '../mission/distance';
import type { Cheat } from '../mission/cheats';
import { directionsUrl, type Invite } from '../mission/invite';
import type { LoadedInvite } from '../mission/inviteRequests';
import type { Place } from '../mission/places';
import { AboutPanel } from './AboutPanel';
import './App.css';
import { isFaceButton, type ControllerLayout, type FaceButton } from '../lib/gamepad';
import { ButtonGlyph } from './ButtonGlyph';
import { CheatCodesAbout } from './CheatCodesAbout';
import { CheatEffects } from './CheatEffects';
import { CheatHud } from './CheatHud';
import './InvitePage.css';
import { InviteMap, type InviteMapControls } from './InviteMap';
import { InviteTopBar } from './InviteTopBar';
import { MapCredit } from './MapCredit';
import { MissionCard } from './MissionCard';
import { NotFound } from './NotFoundPage';
import { ProfileLinks } from './ProfileLinks';
import { useCheats } from './useCheats';
import { useGamepad } from './useGamepad';

type ImageSaving = 'idle' | 'saving' | 'failed';
type AboutState = 'closed' | 'open' | 'at-cheat-field';

type DistanceLookup =
	| { state: 'idle' }
	| { state: 'locating' }
	| { state: 'found'; label: string }
	| { state: 'failed' };

export function InvitePage({ invite }: { invite: Promise<LoadedInvite> }) {
	return (
		<div className="invite-backdrop">
			<InviteTopBar />
			<Suspense fallback={<LoadingMessage />}>
				<InviteContent invite={invite} />
			</Suspense>
		</div>
	);
}

function LoadingMessage() {
	return (
		<main className="invite-message">
			<p className="invite-briefing" role="status">
				Loading the mission…
			</p>
		</main>
	);
}

function InviteContent({ invite }: { invite: Promise<LoadedInvite> }) {
	const load = use(invite);

	if (load.state === 'found') return <InviteDetails invite={load.invite} />;
	if (load.state === 'failed') {
		return (
			<MessagePage
				title="Couldn't load this invite"
				text="Check your connection and reload the page."
			/>
		);
	}
	return <NotFound subject="invite" />;
}

function InviteDetails({ invite }: { invite: Invite }) {
	const [distance, setDistance] = useState<DistanceLookup>({ state: 'idle' });
	const [about, setAbout] = useState<AboutState>('closed');
	const aboutOpen = about !== 'closed';
	const [cheat, setCheat] = useState(invite.cheat);
	const { lastEvent, enterCheat } = useCheats(cheat, setCheat);
	const [cardShown, setCardShown] = useState(true);
	const [imageSaving, setImageSaving] = useState<ImageSaving>('idle');
	const mapControls = useRef<InviteMapControls>(null);

	function locate() {
		setDistance({ state: 'locating' });
		navigator.geolocation.getCurrentPosition(
			(position) => setDistance({ state: 'found', label: distanceTo(invite.place, position) }),
			() => setDistance({ state: 'failed' }),
			{ timeout: 15000, maximumAge: 300000 }
		);
	}

	function setAboutOpen(open: boolean) {
		setAbout(open ? 'open' : 'closed');
	}

	function pressButton(button: FaceButton) {
		if (aboutOpen) {
			if (button === 'right') setAboutOpen(false);
			return;
		}
		if (button === 'right') {
			setAboutOpen(true);
			return;
		}
		if (button === 'top') {
			saveImage();
			return;
		}
		if (!cardShown) {
			setCardShown(true);
			return;
		}
		if (button === 'bottom') {
			window.location.assign(directionsUrl(invite.place));
			return;
		}
		locate();
	}

	async function saveImage() {
		if (imageSaving === 'saving' || mapControls.current === null) return;
		setImageSaving('saving');
		setCardShown(true);
		try {
			const [view, { imageOfView }, { downloadFile }] = await Promise.all([
				mapControls.current.captureView(),
				import('./inviteImage'),
				import('./imageFile')
			]);
			downloadFile(await imageOfView({ ...invite, cheat }, view));
			setImageSaving('idle');
		} catch {
			setImageSaving('failed');
		}
	}

	useEffect(() => {
		if (!aboutOpen) return;
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setAboutOpen(false);
		};
		window.addEventListener('keydown', closeOnEscape);
		return () => window.removeEventListener('keydown', closeOnEscape);
	}, [aboutOpen]);

	const layout = useGamepad((button) => {
		if (button === 'select') setAbout('at-cheat-field');
		if (isFaceButton(button)) pressButton(button);
	});

	return (
		<main className={cheat === null ? 'invite' : 'invite has-cheat-hud'}>
			<div className="invite-map-screen">
				<InviteMap
					ref={mapControls}
					invite={invite}
					locked={aboutOpen}
					card={<MissionCard invite={invite} shown={cardShown} />}
					cardShown={cardShown}
					setCardShown={setCardShown}
				/>
				<nav aria-label="Map actions" className="map-prompts" inert={aboutOpen}>
					<a
						className={promptClass(cardShown)}
						href={directionsUrl(invite.place)}
						target="_blank"
						rel="noreferrer"
					>
						Set destination
						<ButtonGlyph button="bottom" layout={layout} />
					</a>
					<button
						type="button"
						className={promptClass(cardShown)}
						disabled={distance.state === 'locating'}
						onClick={locate}
					>
						{distancePrompt(distance)}
						<ButtonGlyph button="left" layout={layout} />
					</button>
					<button
						type="button"
						className="map-prompt"
						aria-expanded={aboutOpen}
						aria-controls="invite-about"
						onClick={() => setAboutOpen(true)}
					>
						About
						<ButtonGlyph button="right" layout={layout} />
					</button>
					<button
						type="button"
						className="map-prompt"
						disabled={imageSaving === 'saving'}
						onClick={saveImage}
					>
						{saveImagePrompt(imageSaving)}
						<ButtonGlyph button="top" layout={layout} />
					</button>
				</nav>
				<CheatHud cheat={cheat} />
				<MapCredit inert={aboutOpen} />
				{aboutOpen && (
					<>
						<div className="invite-about-backdrop" onClick={() => setAboutOpen(false)} />
						<InviteAbout
							accent={invite.accent}
							layout={layout}
							onClose={() => setAboutOpen(false)}
							activeCheat={cheat}
							onCheat={enterCheat}
							startAtCheatField={about === 'at-cheat-field'}
						/>
					</>
				)}
			</div>
			<CheatEffects activeCheat={cheat} lastEvent={lastEvent} />
		</main>
	);
}

interface InviteAboutProps {
	accent: string;
	layout: ControllerLayout;
	onClose: () => void;
	activeCheat: Cheat | null;
	onCheat: (cheat: Cheat) => void;
	startAtCheatField: boolean;
}

function InviteAbout({
	accent,
	layout,
	onClose,
	activeCheat,
	onCheat,
	startAtCheatField
}: InviteAboutProps) {
	return (
		<section
			id="invite-about"
			className="invite-about about-panel"
			aria-labelledby="invite-about-title"
		>
			<AboutPanel
				titleId="invite-about-title"
				accent={accent}
				layout={layout}
				onBack={onClose}
				focusBack={!startAtCheatField}
			>
				<h3 className="about-heading">What this is</h3>
				<p>
					Mission Creep turns anything into a mission: a plan, a chore or a party, shown as a
					mission card on a map. Share it as an image, or as an invite link with directions. Crafted
					by{' '}
					<a href={linkedInProfileUrl} target="_blank" rel="noreferrer">
						Tiberius
					</a>
					.
				</p>
				<ProfileLinks />
				<p>
					<a href="/">Make your own mission</a>: it takes ten seconds.
				</p>
				<p>
					Ideas to make it better are very welcome: email{' '}
					<a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
				</p>
				<h3 className="about-heading">Privacy</h3>
				<p>
					This invite's mission, place, photo and its preview picture are saved on Cloudflare so the
					link works. Anyone with the link can see them. (If loading it fails, the error is logged
					and kept for seven days, and Cloudflare may attach details from the request to it.) To
					have it deleted, email <a href={`mailto:${contactEmail}`}>{contactEmail}</a> with its
					link.
				</p>
				<p>"How far is it?" uses your location on this device only. It's never sent anywhere.</p>
				<p>
					Page views are counted with Cloudflare Web Analytics, without cookies and without
					identifying you.
				</p>
				<CheatCodesAbout
					headingLevel="h3"
					activeCheat={activeCheat}
					onCheat={onCheat}
					focusField={startAtCheatField}
				/>
				<h3 className="about-heading">Credits</h3>
				<p>
					Maps:{' '}
					<a href="https://openfreemap.org" target="_blank" rel="noreferrer">
						OpenFreeMap
					</a>{' '}
					<a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">
						© OpenMapTiles
					</a>
					, data{' '}
					<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
						© OpenStreetMap contributors
					</a>
					. Button symbols:{' '}
					<a href="https://kenney.nl/assets/input-prompts" target="_blank" rel="noreferrer">
						Input Prompts by Kenney
					</a>{' '}
					(CC0; they match your controller).
				</p>
				<p className="about-panel-small-print">
					Not affiliated with Rockstar Games, Take-Two Interactive or Sony Interactive
					Entertainment. The cheat code icons are © Rockstar Games.
				</p>
			</AboutPanel>
		</section>
	);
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

function promptClass(cardShown: boolean): string {
	return cardShown ? 'map-prompt' : 'map-prompt map-prompt-hidden';
}

function saveImagePrompt(saving: ImageSaving): string {
	if (saving === 'saving') return 'Saving…';
	if (saving === 'failed') return 'Try again';
	return 'Save image';
}

function distancePrompt(distance: DistanceLookup): string {
	if (distance.state === 'locating') return 'Finding you…';
	if (distance.state === 'failed') return 'Try again';
	if (distance.state === 'found') return distance.label;
	return 'How far is it?';
}

function distanceTo(place: Place, position: GeolocationPosition): string {
	return distanceAwayLabel(kilometresBetween(position.coords, place));
}
