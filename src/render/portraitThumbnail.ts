import { withoutColourProfile } from '../lib/imageBytes';
import { centeredSquareCrop } from './draw';

const photoByteBudget = 1000;
const backgroundForTransparentPhotos = '#1a1d26';
const attempts = [
	{ size: 80, quality: 0.6 },
	{ size: 80, quality: 0.45 },
	{ size: 80, quality: 0.3 },
	{ size: 64, quality: 0.3 },
	{ size: 56, quality: 0.2 }
];

export async function portraitThumbnail(portrait: ImageBitmap): Promise<Uint8Array> {
	let bytes: Uint8Array = new Uint8Array();
	for (const { size, quality } of attempts) {
		bytes = withoutColourProfile(await encodedSquare(portrait, size, quality));
		if (bytes.length <= photoByteBudget) break;
	}
	return bytes;
}

async function encodedSquare(
	portrait: ImageBitmap,
	size: number,
	quality: number
): Promise<Uint8Array> {
	const canvas = document.createElement('canvas');
	canvas.width = size;
	canvas.height = size;
	const context = canvas.getContext('2d');
	if (context === null) throw new Error('This browser cannot draw on a canvas.');
	context.fillStyle = backgroundForTransparentPhotos;
	context.fillRect(0, 0, size, size);
	context.imageSmoothingQuality = 'high';
	const crop = centeredSquareCrop(portrait.width, portrait.height);
	context.drawImage(portrait, crop.x, crop.y, crop.size, crop.size, 0, 0, size, size);
	const webp = await canvasBlob(canvas, 'image/webp', quality);
	const image = webp.type === 'image/webp' ? webp : await canvasBlob(canvas, 'image/jpeg', quality);
	return new Uint8Array(await image.arrayBuffer());
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
	return new Promise((resolve, reject) => {
		canvas.toBlob(
			(blob) => {
				if (blob === null) reject(new Error('The photo could not be made smaller.'));
				else resolve(blob);
			},
			type,
			quality
		);
	});
}
