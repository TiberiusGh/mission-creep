import { useRef } from 'react';
import { AboutText, NotAffiliated } from './AboutText';
import { ModalSheet } from './ModalSheet';

export function AboutButton() {
	const aboutSheet = useRef<HTMLDialogElement>(null);

	return (
		<>
			<button
				type="button"
				className="top-bar-about"
				onClick={() => aboutSheet.current?.showModal()}
			>
				About
			</button>
			<ModalSheet dialogRef={aboutSheet} title="About">
				<div className="about">
					<AboutText headingLevel="h3" />
					<NotAffiliated className="about-small-print" />
				</div>
			</ModalSheet>
		</>
	);
}
