import { concatenated, textAt } from './bytes';

export type PhotoType = 'image/jpeg' | 'image/webp';

const jpegMetadataMarkers = [0xe1, 0xe2, 0xfe];
const jpegStartOfScan = 0xda;

export function imageTypeOf(bytes: Uint8Array): PhotoType | null {
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
	if (textAt(bytes, 0, 4) === 'RIFF' && textAt(bytes, 8, 4) === 'WEBP') return 'image/webp';
	return null;
}

export function withoutColourProfile(bytes: Uint8Array): Uint8Array {
	const type = imageTypeOf(bytes);
	if (type === 'image/webp') return webpWithOnlyThePicture(bytes);
	if (type === 'image/jpeg') return jpegWithoutMetadata(bytes);
	return bytes;
}

function webpWithOnlyThePicture(bytes: Uint8Array): Uint8Array {
	const picture = webpChunk(bytes, 'VP8 ');
	if (picture === null || webpChunk(bytes, 'ALPH') !== null) return bytes;
	const padding = picture.length % 2;
	const file = new Uint8Array(20 + picture.length + padding);
	const view = new DataView(file.buffer);
	writeText(file, 0, 'RIFF');
	view.setUint32(4, file.length - 8, true);
	writeText(file, 8, 'WEBP');
	writeText(file, 12, 'VP8 ');
	view.setUint32(16, picture.length, true);
	file.set(picture, 20);
	return file;
}

function webpChunk(bytes: Uint8Array, name: string): Uint8Array | null {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	let offset = 12;
	while (offset + 8 <= bytes.length) {
		const length = view.getUint32(offset + 4, true);
		if (textAt(bytes, offset, 4) === name) return bytes.subarray(offset + 8, offset + 8 + length);
		offset += 8 + length + (length % 2);
	}
	return null;
}

function jpegWithoutMetadata(bytes: Uint8Array): Uint8Array {
	const kept = [bytes.subarray(0, 2)];
	let offset = 2;
	while (offset + 4 <= bytes.length && bytes[offset] === 0xff) {
		const marker = bytes[offset + 1];
		if (marker === jpegStartOfScan) break;
		const segmentEnd = offset + 2 + ((bytes[offset + 2] << 8) | bytes[offset + 3]);
		if (!jpegMetadataMarkers.includes(marker)) kept.push(bytes.subarray(offset, segmentEnd));
		offset = segmentEnd;
	}
	kept.push(bytes.subarray(offset));
	return concatenated(kept);
}

function writeText(bytes: Uint8Array, offset: number, text: string) {
	for (let index = 0; index < text.length; index++) bytes[offset + index] = text.charCodeAt(index);
}
