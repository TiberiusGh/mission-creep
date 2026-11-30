import { withoutColourProfile } from '../lib/imageBytes';
import { centeredSquareCrop } from './draw';

const backgroundForTransparentPhotos = '#1a1d26';
const sharpestFirst = [
	...[0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2].map((quality) => ({ size: 96, quality })),
	{ size: 80, quality: 0.3 },
	{ size: 64, quality: 0.2 }
];

export async function portraitThumbnails(portrait: ImageBitmap): Promise<Uint8Array[]> {
	const thumbnails: Uint8Array[] = [];
	for (const { size, quality } of sharpestFirst) {
		thumbnails.push(withoutColourProfile(await encodedSquare(portrait, size, quality)));
	}
	return thumbnails;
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
