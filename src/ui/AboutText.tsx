import { contactEmail, linkedInProfileUrl } from '../config';
import type { Cheat } from '../mission/cheats';
import { CheatCodesAbout } from './CheatCodesAbout';
import { ProfileLinks } from './ProfileLinks';

interface AboutTextProps {
	headingLevel: 'h2' | 'h3';
	activeCheat: Cheat | null;
	onCheat: (cheat: Cheat) => void;
}

export function AboutText({ headingLevel: Heading, activeCheat, onCheat }: AboutTextProps) {
	return (
		<>
			<Heading className="about-heading">What this is</Heading>
			<p>
				Mission Creep turns anything into a mission: a plan, a chore or a party, shown as a mission
				card on a map. Share it as an image, or as an invite link with directions. Crafted by{' '}
				<a href={linkedInProfileUrl} target="_blank" rel="noreferrer">
					Tiberius
				</a>
				.
			</p>
			<ProfileLinks />
			<p>
				Ideas to make it better are very welcome: email{' '}
				<a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
			</p>
			<Heading className="about-heading">Privacy</Heading>
			<p>
				Your photo stays on this device unless you create an invite link. Then the mission, its
				place, your photo and a picture of the mission on its map are saved on Cloudflare, so the
				link can open on your friends' phones and show that picture as its preview in chats. Anyone
				with the link can see them. (If saving or opening an invite fails, the error is logged and
				kept for seven days, and Cloudflare may attach details from the request to it.) To have an
				invite deleted, email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
			</p>
			<p>
				While you type in the place search, your text goes to{' '}
				<a href="https://photon.komoot.io" target="_blank" rel="noreferrer">
					komoot's Photon search
				</a>{' '}
				(OpenStreetMap data), so a nearby landmark or street works better than your home address.
			</p>
			<p>
				The map comes from OpenFreeMap, which sees the area you look at. Spawn point asks for your
				location only when you press it, and only to put the pin there. It leaves this device only
				in an invite link you create.
			</p>
			<p>
				Page views are counted with Cloudflare Web Analytics, without cookies and without
				identifying you. Its script loads from static.cloudflareinsights.com; ad blockers often
				block it, and the site works the same.
			</p>
			<CheatCodesAbout headingLevel={Heading} activeCheat={activeCheat} onCheat={onCheat} />
			<Heading className="about-heading">Credits</Heading>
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
				. When they can't load, an original drawn map stands in.
			</p>
			<p className="about-small-print">
				Not affiliated with Rockstar Games or Take-Two Interactive. The cheat code icons are ©
				Rockstar Games.
			</p>
		</>
	);
}
