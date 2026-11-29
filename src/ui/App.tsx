import { useRef, useState, type CSSProperties } from 'react';
import { textColorOnAccent } from '../lib/contrast';
import { slug } from '../lib/slug';
import { defaultMission, type Mission } from '../mission/mission';
import './App.css';
import { MissionForm } from './MissionForm';
import { MissionPreview } from './MissionPreview';

export function App() {
	const [mission, setMission] = useState<Mission>(defaultMission);
	const [portrait, setPortrait] = useState<ImageBitmap | null>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);

	function updateMission(changes: Partial<Mission>) {
		setMission((current) => ({ ...current, ...changes }));
	}

	async function choosePortrait(file: File) {
		setPortrait(await createImageBitmap(file));
	}

	function download() {
		const canvas = canvasRef.current;
		if (canvas === null) return;
		downloadCanvasAsPng(canvas, `${slug(mission.title)}.png`);
	}

	return (
		<div className="app" style={accentVariables(mission.accent)}>
			<header className="top-bar">
				<div className="brand">
					<svg
						width="26"
						height="26"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2.2"
						aria-hidden="true"
					>
						<circle cx="12" cy="12" r="9" />
						<circle cx="12" cy="12" r="3.5" fill="currentColor" />
					</svg>
					<span className="brand-name">Mission Creep</span>
				</div>
			</header>

			<main className="workspace">
				<MissionForm
					mission={mission}
					hasPortrait={portrait !== null}
					onChange={updateMission}
					onPortraitChosen={choosePortrait}
					onDownload={download}
				/>
				<MissionPreview mission={mission} portrait={portrait} canvasRef={canvasRef} />
			</main>

			<footer className="site-footer">
				Not affiliated with Rockstar Games or Take-Two Interactive.
			</footer>
		</div>
	);
}

function accentVariables(accent: string): CSSProperties {
	return { '--accent': accent, '--on-accent': textColorOnAccent(accent) } as CSSProperties;
}

function downloadCanvasAsPng(canvas: HTMLCanvasElement, fileName: string) {
	canvas.toBlob((blob) => {
		if (blob === null) return;
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = fileName;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}, 'image/png');
}
