import { centeredSquareCrop } from './draw';

const thumbnailSize = 96;
const thumbnailQuality = 0.6;

export async function portraitThumbnail(portrait: ImageBitmap): Promise<Uint8Array> {
	const canvas = document.createElement('canvas');
	canvas.width = thumbnailSize;
	canvas.height = thumbnailSize;
	const context = canvas.getContext('2d');
	if (context === null) throw new Error('This browser cannot draw on a canvas.');
	const crop = centeredSquareCrop(portrait.width, portrait.height);
	context.drawImage(
		portrait,
		crop.x,
		crop.y,
		crop.size,
		crop.size,
		0,
		0,
		thumbnailSize,
		thumbnailSize
	);
	const webp = await canvasBlob(canvas, 'image/webp');
	const image = webp.type === 'image/webp' ? webp : await canvasBlob(canvas, 'image/jpeg');
	return new Uint8Array(await image.arrayBuffer());
}

function canvasBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
	return new Promise((resolve, reject) => {
		canvas.toBlob(
			(blob) => {
				if (blob === null) reject(new Error('The photo could not be made smaller.'));
				else resolve(blob);
			},
			type,
			thumbnailQuality
		);
	});
}
