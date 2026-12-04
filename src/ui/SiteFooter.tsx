import { useId, useRef, type MouseEvent, type RefObject } from 'react';
import { authorProfileUrl } from '../config';
import { AboutText } from './AboutText';
import { BrandIcon } from './BrandIcon';
import { ButtonGlyph } from './ButtonGlyph';
import './InvitePage.css';
import { useGamepad } from './useGamepad';

export function SiteFooter({ accent }: { accent: string }) {
	const aboutDialog = useRef<HTMLDialogElement>(null);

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
						onClick={() => aboutDialog.current?.showModal()}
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
			<AboutDialog dialogRef={aboutDialog} accent={accent} />
		</footer>
	);
}

interface AboutDialogProps {
	dialogRef: RefObject<HTMLDialogElement | null>;
	accent: string;
}

function AboutDialog({ dialogRef, accent }: AboutDialogProps) {
	const layout = useGamepad(ignoreButton);
	const titleId = useId();

	return (
		<dialog
			ref={dialogRef}
			className="invite-about about-dialog"
			aria-labelledby={titleId}
			onClick={closeOnBackdropClick}
		>
			<div className="invite-card-bar" style={{ background: accent }} />
			<div className="invite-about-body">
				<div className="invite-about-head">
					<h2 id={titleId} className="invite-about-title">
						About
					</h2>
					<button type="button" className="map-prompt" onClick={() => dialogRef.current?.close()}>
						Back
						<ButtonGlyph button="right" layout={layout} />
					</button>
				</div>
				<AboutText headingLevel="h3" />
			</div>
		</dialog>
	);
}

function ignoreButton() {}

function closeOnBackdropClick(event: MouseEvent<HTMLDialogElement>) {
	if (event.target === event.currentTarget) event.currentTarget.close();
}
