import { describe, expect, it } from 'vitest';
import { concatenated } from './bytes';
import { imageTypeOf, withoutColourProfile } from './imageBytes';

function ascii(text: string): Uint8Array {
	return Uint8Array.from(text, (character) => character.charCodeAt(0));
}

function littleEndian(value: number): Uint8Array {
	return Uint8Array.of(value & 0xff, (value >> 8) & 0xff, (value >> 16) & 0xff, value >>> 24);
}

function webpChunk(name: string, body: Uint8Array): Uint8Array {
	const padding = new Uint8Array(body.length % 2);
	return concatenated([ascii(name), littleEndian(body.length), body, padding]);
}

function webpFile(chunks: Uint8Array[]): Uint8Array {
	const body = concatenated([ascii('WEBP'), ...chunks]);
	return concatenated([ascii('RIFF'), littleEndian(body.length), body]);
}

function jpegSegment(marker: number, body: Uint8Array): Uint8Array {
	const length = body.length + 2;
	return concatenated([Uint8Array.of(0xff, marker, length >> 8, length & 0xff), body]);
}

const picture = ascii('picture data!');
const colourProfile = new Uint8Array(456).fill(7);

describe('imageTypeOf', () => {
	it('recognises JPEG and WebP by their first bytes', () => {
		expect(imageTypeOf(Uint8Array.of(0xff, 0xd8, 0xff, 0xe0))).toBe('image/jpeg');
		expect(imageTypeOf(webpFile([webpChunk('VP8 ', picture)]))).toBe('image/webp');
	});

	it('rejects anything else', () => {
		expect(imageTypeOf(ascii('<svg onload="alert(1)"/>'))).toBeNull();
		expect(imageTypeOf(ascii('\x89PNG\r\n'))).toBeNull();
	});
});

describe('withoutColourProfile', () => {
	it('keeps only the picture of a WebP, as a valid simple WebP file', () => {
		const withProfile = webpFile([
			webpChunk('VP8X', new Uint8Array(10)),
			webpChunk('ICCP', colourProfile),
			webpChunk('VP8 ', picture)
		]);
		const stripped = withoutColourProfile(withProfile);
		expect(stripped).toEqual(webpFile([webpChunk('VP8 ', picture)]));
		expect(withProfile.length - stripped.length).toBe(8 + 10 + 8 + 456);
	});

	it('leaves a WebP with transparency alone', () => {
		const transparent = webpFile([
			webpChunk('VP8X', new Uint8Array(10)),
			webpChunk('ALPH', ascii('alpha')),
			webpChunk('VP8 ', picture)
		]);
		expect(withoutColourProfile(transparent)).toEqual(transparent);
	});

	it('drops the colour profile, Exif and comments from a JPEG but keeps the picture', () => {
		const jfif = jpegSegment(0xe0, ascii('JFIF\0'));
		const quantisation = jpegSegment(0xdb, ascii('tables'));
		const scan = concatenated([
			jpegSegment(0xda, ascii('scan')),
			ascii('entropy'),
			Uint8Array.of(0xff, 0xd9)
		]);
		const withMetadata = concatenated([
			Uint8Array.of(0xff, 0xd8),
			jfif,
			jpegSegment(0xe1, ascii('Exif\0\0camera')),
			jpegSegment(0xe2, colourProfile),
			jpegSegment(0xfe, ascii('a comment')),
			quantisation,
			scan
		]);
		expect(withoutColourProfile(withMetadata)).toEqual(
			concatenated([Uint8Array.of(0xff, 0xd8), jfif, quantisation, scan])
		);
	});
});
