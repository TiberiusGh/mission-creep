import { useId, type MouseEvent, type RefObject } from 'react';
import { authorProfileUrl } from '../config';
import type { Cheat } from '../mission/cheats';
import { AboutPanel } from './AboutPanel';
import { AboutText } from './AboutText';
import { BrandIcon } from './BrandIcon';
import { useGamepad } from './useGamepad';

interface SiteFooterProps {
	accent: string;
	aboutDialogRef: RefObject<HTMLDialogElement | null>;
	activeCheat: Cheat | null;
	onCheat: (cheat: Cheat) => void;
}

export function SiteFooter({ accent, aboutDialogRef, activeCheat, onCheat }: SiteFooterProps) {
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
						onClick={() => aboutDialogRef.current?.showModal()}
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
			<AboutDialog
				dialogRef={aboutDialogRef}
				accent={accent}
				activeCheat={activeCheat}
				onCheat={onCheat}
			/>
		</footer>
	);
}

interface AboutDialogProps {
	dialogRef: RefObject<HTMLDialogElement | null>;
	accent: string;
	activeCheat: Cheat | null;
	onCheat: (cheat: Cheat) => void;
}

function AboutDialog({ dialogRef, accent, activeCheat, onCheat }: AboutDialogProps) {
	const layout = useGamepad(ignoreButton);
	const titleId = useId();

	return (
		<dialog
			ref={dialogRef}
			className="about-panel about-dialog"
			aria-labelledby={titleId}
			onClick={closeOnBackdropClick}
		>
			<AboutPanel
				titleId={titleId}
				accent={accent}
				layout={layout}
				onBack={() => dialogRef.current?.close()}
			>
				<AboutText headingLevel="h3" activeCheat={activeCheat} onCheat={onCheat} />
			</AboutPanel>
		</dialog>
	);
}

function ignoreButton() {}

function closeOnBackdropClick(event: MouseEvent<HTMLDialogElement>) {
	if (event.target === event.currentTarget) event.currentTarget.close();
}
