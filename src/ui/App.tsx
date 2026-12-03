import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { slug } from '../lib/slug';
import { defaultMission, type Mission } from '../mission/mission';
import { randomPlaceOtherThan } from '../mission/places';
import { portraitThumbnail } from '../render/portraitThumbnail';
import './App.css';
import { AboutButton } from './AboutButton';
import { BrandIcon } from './BrandIcon';
import { MissionForm } from './MissionForm';
import { MissionPreview } from './MissionPreview';
import { SiteFooter } from './SiteFooter';

interface Portrait {
	image: ImageBitmap;
	invitePhoto: Uint8Array;
	thumbnailUrl: string;
}

export function App() {
	const [mission, setMission] = useState<Mission>(startingMission);
	const [hasEdited, setHasEdited] = useState(false);
	const [portrait, setPortrait] = useState<Portrait | null>(null);
	const [pictureExpanded, setPictureExpanded] = useState(false);
	const [canShareFiles] = useState(browserCanShareFiles);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	useOnScrollDown(pictureExpanded, () => changePictureExpanded(false));

	function updateMission(changes: Partial<Mission>) {
		setMission((current) => ({ ...current, ...changes }));
		setHasEdited(true);
	}

	async function choosePortrait(file: File) {
		const image = await createImageBitmap(file);
		const invitePhoto = await portraitThumbnail(image);
		replacePortrait({ image, invitePhoto, thumbnailUrl: URL.createObjectURL(file) });
	}

	function replacePortrait(next: Portrait | null) {
		if (portrait !== null) URL.revokeObjectURL(portrait.thumbnailUrl);
		setPortrait(next);
	}

	function changePictureExpanded(expanded: boolean) {
		if (expanded) window.scrollTo({ top: 0, behavior: 'smooth' });
		setPictureExpanded(expanded);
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
					<BrandIcon size={26} />
					<span className="brand-name">Mission Creep</span>
				</div>
				<AboutButton />
			</header>

			<main className={pictureExpanded ? 'workspace is-picture-expanded' : 'workspace'}>
				<MissionForm
					animateReveals={hasEdited}
					mission={mission}
					portraitUrl={portrait?.thumbnailUrl ?? null}
					invitePhoto={portrait?.invitePhoto ?? null}
					pictureExpanded={pictureExpanded}
					onPictureExpandedChange={changePictureExpanded}
					onChange={updateMission}
					onPortraitChosen={choosePortrait}
					onPortraitRemoved={() => replacePortrait(null)}
					canShare={canShareFiles}
					onShare={share}
					onDownload={download}
				/>
				<MissionPreview
					mission={mission}
					portrait={portrait?.image ?? null}
					canvasRef={canvasRef}
				/>
			</main>

			<SiteFooter />
		</div>
	);
}

function startingMission(): Mission {
	return { ...defaultMission, place: randomPlaceOtherThan(null) };
}

const swipeDistance = 24;

function useOnScrollDown(active: boolean, onScrollDown: () => void) {
	const scrolledDown = useEffectEvent(onScrollDown);

	useEffect(() => {
		if (!active) return;
		let touchStartY: number | null = null;
		const onWheel = (event: WheelEvent) => {
			if (event.deltaY > 0) scrolledDown();
		};
		const onTouchStart = (event: TouchEvent) => {
			touchStartY = event.touches[0].clientY;
		};
		const onTouchMove = (event: TouchEvent) => {
			if (touchStartY === null) return;
			if (touchStartY - event.touches[0].clientY < swipeDistance) return;
			touchStartY = null;
			scrolledDown();
		};
		window.addEventListener('wheel', onWheel, { passive: true });
		window.addEventListener('touchstart', onTouchStart, { passive: true });
		window.addEventListener('touchmove', onTouchMove, { passive: true });
		return () => {
			window.removeEventListener('wheel', onWheel);
			window.removeEventListener('touchstart', onTouchStart);
			window.removeEventListener('touchmove', onTouchMove);
		};
	}, [active]);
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
