import type { Mission } from '../mission/mission';
import type { Place } from '../mission/places';
import { paintLinkPreview } from '../render/renderMission';

const jpegQuality = 0.8;
const longestWait = 8000;

export function linkPreviewOf(
	mission: Mission,
	place: Place,
	photo: Uint8Array | null
): Promise<Blob | null> {
	return Promise.race([drawnLinkPreview(mission, place, photo), nothingAfter(longestWait)]);
}

async function drawnLinkPreview(
	mission: Mission,
	place: Place,
	photo: Uint8Array | null
): Promise<Blob | null> {
	try {
		const canvas = document.createElement('canvas');
		await paintLinkPreview(canvas, mission, place, await portraitOf(photo));
		return await jpegOf(canvas);
	} catch {
		return null;
	}
}

async function portraitOf(photo: Uint8Array | null): Promise<ImageBitmap | null> {
	if (photo === null) return null;
	return createImageBitmap(new Blob([photo.slice()]));
}

function jpegOf(canvas: HTMLCanvasElement): Promise<Blob | null> {
	return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', jpegQuality));
}

function nothingAfter(milliseconds: number): Promise<null> {
	return new Promise((resolve) => setTimeout(() => resolve(null), milliseconds));
}
