import { useRef, useState } from 'react';
import { slug } from '../lib/slug';
import { defaultMission, type Mission } from '../mission/mission';
import { portraitThumbnails } from '../render/portraitThumbnail';
import './App.css';
import { MissionForm } from './MissionForm';
import { MissionPreview } from './MissionPreview';

export function App() {
	const [mission, setMission] = useState<Mission>(defaultMission);
	const [hasEdited, setHasEdited] = useState(false);
	const [portrait, setPortrait] = useState<ImageBitmap | null>(null);
	const [invitePhotos, setInvitePhotos] = useState<readonly Uint8Array[]>([]);
	const [canShareFiles] = useState(browserCanShareFiles);
	const canvasRef = useRef<HTMLCanvasElement>(null);

	function updateMission(changes: Partial<Mission>) {
		setMission((current) => ({ ...current, ...changes }));
		setHasEdited(true);
	}

	async function choosePortrait(file: File) {
		const image = await createImageBitmap(file);
		setPortrait(image);
		setInvitePhotos(await portraitThumbnails(image));
	}

	async function currentImage(): Promise<File | null> {
		const canvas = canvasRef.current;
		if (canvas === null) return null;
		return pngFile(canvas, `${slug(mission.title)}.png`);
	}

	async function download() {
		const image = await currentImage();
		if (image === null) return;
		downloadFile(image);
	}

	async function share() {
		const image = await currentImage();
		if (image === null) return;
		await shareOrDownload(image, mission.title);
	}

	return (
		<div className="app">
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
					animateReveals={hasEdited}
					mission={mission}
					hasPortrait={portrait !== null}
					invitePhotos={invitePhotos}
					onChange={updateMission}
					onPortraitChosen={choosePortrait}
					canShare={canShareFiles}
					onShare={share}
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

function browserCanShareFiles(): boolean {
	if (typeof navigator.canShare !== 'function') return false;
	const sampleImage = new File([''], 'mission.png', { type: 'image/png' });
	return navigator.canShare({ files: [sampleImage] });
}

function pngFile(canvas: HTMLCanvasElement, fileName: string): Promise<File> {
	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (blob === null) {
				reject(new Error('The canvas could not be saved as a PNG.'));
				return;
			}
			resolve(new File([blob], fileName, { type: 'image/png' }));
		}, 'image/png');
	});
}

function downloadFile(file: File) {
	const url = URL.createObjectURL(file);
	const link = document.createElement('a');
	link.href = url;
	link.download = file.name;
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function shareOrDownload(image: File, title: string) {
	try {
		await navigator.share({ files: [image], title });
	} catch (error) {
		if (isCancelledShare(error)) return;
		downloadFile(image);
	}
}

function isCancelledShare(error: unknown): boolean {
	return error instanceof DOMException && error.name === 'AbortError';
}
