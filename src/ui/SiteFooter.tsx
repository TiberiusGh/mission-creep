import { useEffect, useRef, useState } from 'react';
import { authorProfileUrl } from '../config';
import { AboutText, NotAffiliated } from './AboutText';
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
						Crafted by Tiberius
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
				<AboutText headingLevel="h2" />
			</section>
			<NotAffiliated className="status-bar-small-print" />
		</footer>
	);
}
