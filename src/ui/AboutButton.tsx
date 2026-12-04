import type { RefObject } from 'react';
import type { Cheat } from '../mission/cheats';
import { AboutText } from './AboutText';
import { ModalSheet } from './ModalSheet';

interface AboutButtonProps {
	dialogRef: RefObject<HTMLDialogElement | null>;
	activeCheat: Cheat | null;
	onCheat: (cheat: Cheat) => void;
}

export function AboutButton({ dialogRef, activeCheat, onCheat }: AboutButtonProps) {
	return (
		<>
			<button
				type="button"
				className="top-bar-about"
				onClick={() => dialogRef.current?.showModal()}
			>
				About
			</button>
			<ModalSheet dialogRef={dialogRef} title="About">
				<div className="about">
					<AboutText headingLevel="h3" activeCheat={activeCheat} onCheat={onCheat} />
				</div>
			</ModalSheet>
		</>
	);
}
