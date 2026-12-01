import { useEffect, useRef, useState } from 'react';
import { authorProfileUrl, contactEmail } from '../config';
import { BrandIcon } from './BrandIcon';

export function SiteFooter() {
	const [aboutOpen, setAboutOpen] = useState(false);
	const aboutRef = useRef<HTMLElement>(null);

	useEffect(() => {
		if (aboutOpen) aboutRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
	}, [aboutOpen]);

	return (
		<footer className="status-bar">
			<div className="status-bar-row">
				<span className="status-bar-brand">
					<BrandIcon size={18} />
					Mission Creep
				</span>
				<nav aria-label="Footer" className="status-bar-links">
					<button
						type="button"
						className="status-bar-link"
						aria-expanded={aboutOpen}
						aria-controls="about"
						onClick={() => setAboutOpen((open) => !open)}
					>
						About
					</button>
					<a className="status-bar-link" href={authorProfileUrl} target="_blank" rel="noreferrer">
						Made by Tiberius
						<svg
							width="12"
							height="12"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.4"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M7 17L17 7M9 7h8v8" />
						</svg>
					</a>
				</nav>
			</div>
			<section id="about" className="about" ref={aboutRef} hidden={!aboutOpen}>
				<AboutText />
			</section>
			<p className="status-bar-small-print">
				Not affiliated with Rockstar Games or Take-Two Interactive.
			</p>
		</footer>
	);
}

function AboutText() {
	return (
		<>
			<h2 className="about-heading">What this is</h2>
			<p>
				Mission Creep turns anything into a mission: a plan, a chore or a party, shown as a mission
				card on a map. Share it as an image, or as an invite link with directions.
			</p>
			<p>
				Ideas to make it better are very welcome: email{' '}
				<a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
			</p>
			<h2 className="about-heading">Privacy</h2>
			<p>
				Your photo stays on this device unless you create an invite link. Then the mission, its
				place and your photo are saved on Cloudflare so the link can open on your friends' phones.
				Anyone with the link can see them. To have an invite deleted, email{' '}
				<a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
			</p>
			<p>
				While you type in the place search, your text goes to{' '}
				<a href="https://photon.komoot.io" target="_blank" rel="noreferrer">
					komoot's Photon search
				</a>{' '}
				(OpenStreetMap data), so a nearby landmark or street works better than your home address.
			</p>
			<h2 className="about-heading">Credits</h2>
			<p>
				The drawn map is an original illustration. Real maps:{' '}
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
				.
			</p>
		</>
	);
}
