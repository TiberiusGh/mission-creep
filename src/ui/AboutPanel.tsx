import type { ReactNode } from 'react';
import type { ControllerLayout } from '../lib/gamepad';
import './AboutPanel.css';
import { ButtonGlyph } from './ButtonGlyph';

interface AboutPanelProps {
	titleId: string;
	accent: string;
	layout: ControllerLayout;
	onBack: () => void;
	focusBack?: boolean;
	children: ReactNode;
}

export function AboutPanel({
	titleId,
	accent,
	layout,
	onBack,
	focusBack = true,
	children
}: AboutPanelProps) {
	return (
		<>
			<div className="accent-bar" style={{ background: accent }} />
			<div className="about-panel-body">
				<div className="about-panel-head">
					<h2 id={titleId} className="about-panel-title">
						About
					</h2>
					<button type="button" className="map-prompt" autoFocus={focusBack} onClick={onBack}>
						Back
						<ButtonGlyph button="right" layout={layout} />
					</button>
				</div>
				{children}
			</div>
		</>
	);
}
