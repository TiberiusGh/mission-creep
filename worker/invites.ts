import { imageTypeOf, type PhotoType } from '../src/lib/imageBytes';
import { inviteMissionFrom } from '../src/mission/invite';
import { newInviteCode } from '../src/mission/inviteCode';

export interface InviteBindings {
	ASSETS: Fetcher;
	DB: D1Database;
	INVITE_CREATION_LIMIT: RateLimit;
}

type PhotoField =
	| { state: 'missing' }
	| { state: 'valid'; bytes: Uint8Array; type: PhotoType }
	| { state: 'invalid' };

type PreviewField =
	{ state: 'missing' } | { state: 'valid'; bytes: Uint8Array } | { state: 'invalid' };

const maxRequestBytes = 400_000;
const maxPhotoBytes = 60_000;
const maxPreviewBytes = 300_000;

export async function createInvite(request: Request, env: InviteBindings): Promise<Response> {
	if (!(await isWithinRateLimit(request, env))) {
		return problem(429, 'Too many invites at once. Wait a minute and try again.');
	}
	if (!hasSmallBody(request)) return problem(413, 'That invite is too big.');
	const form = await formOf(request);
	if (form === null) return problem(400, 'That invite could not be read.');
	const mission = inviteMissionFrom(parsedJson(form.get('mission')));
	if (mission === null) return problem(400, 'That mission is not valid.');
	const photo = await photoField(form.get('photo'));
	if (photo.state === 'invalid')
		return problem(400, 'The photo must be a small JPEG or WebP image.');
	const preview = await previewField(form.get('preview'));
	if (preview.state === 'invalid') return problem(400, 'The link preview must be a JPEG image.');

	const code = newInviteCode();
	const storedPhoto = photo.state === 'valid' ? photo : { bytes: null, type: null };
	const storedPreview = preview.state === 'valid' ? preview.bytes : null;
	await env.DB.prepare(
		'INSERT INTO invites (code, mission, photo, photo_type, preview) VALUES (?, ?, ?, ?, ?)'
	)
		.bind(code, JSON.stringify(mission), storedPhoto.bytes, storedPhoto.type, storedPreview)
		.run();
	return Response.json({ code }, { status: 201 });
}

export async function readInvite(code: string, env: InviteBindings): Promise<Response> {
	const row = await env.DB.prepare('SELECT mission, photo_type FROM invites WHERE code = ?')
		.bind(code)
		.first<{ mission: string; photo_type: string | null }>();
	if (row === null) return problem(404, 'There is no invite with that code.');
	return Response.json(
		{ mission: JSON.parse(row.mission), hasPhoto: row.photo_type !== null },
		{ headers: { 'Cache-Control': 'no-store' } }
	);
}

export async function readInvitePhoto(code: string, env: InviteBindings): Promise<Response> {
	const row = await env.DB.prepare('SELECT photo, photo_type FROM invites WHERE code = ?')
		.bind(code)
		.first<{ photo: number[] | null; photo_type: string | null }>();
	if (row === null || row.photo === null || row.photo_type === null) {
		return problem(404, 'There is no photo for that invite.');
	}
	return new Response(new Uint8Array(row.photo), {
		headers: {
			'Content-Type': row.photo_type,
			'X-Content-Type-Options': 'nosniff',
			'Cache-Control': 'private, max-age=86400'
		}
	});
}

export async function readInvitePreview(code: string, env: InviteBindings): Promise<Response> {
	const row = await env.DB.prepare('SELECT preview FROM invites WHERE code = ?')
		.bind(code)
		.first<{ preview: number[] | null }>();
	if (row === null || row.preview === null) {
		return problem(404, 'There is no link preview for that invite.');
	}
	return new Response(new Uint8Array(row.preview), {
		headers: {
			'Content-Type': 'image/jpeg',
			'X-Content-Type-Options': 'nosniff',
			'Cache-Control': 'public, max-age=86400'
		}
	});
}

async function isWithinRateLimit(request: Request, env: InviteBindings): Promise<boolean> {
	const visitor = request.headers.get('cf-connecting-ip') ?? 'unknown';
	const { success } = await env.INVITE_CREATION_LIMIT.limit({ key: visitor });
	return success;
}

function hasSmallBody(request: Request): boolean {
	const length = Number(request.headers.get('content-length'));
	return length > 0 && length <= maxRequestBytes;
}

async function formOf(request: Request): Promise<FormData | null> {
	try {
		return await request.formData();
	} catch {
		return null;
	}
}

function parsedJson(value: unknown): unknown {
	if (typeof value !== 'string') return null;
	try {
		return JSON.parse(value);
	} catch {
		return null;
	}
}

async function photoField(value: File | string | null): Promise<PhotoField> {
	if (value === null) return { state: 'missing' };
	if (typeof value === 'string' || value.size > maxPhotoBytes) return { state: 'invalid' };
	const bytes = new Uint8Array(await value.arrayBuffer());
	const type = imageTypeOf(bytes);
	if (type === null) return { state: 'invalid' };
	return { state: 'valid', bytes, type };
}

async function previewField(value: File | string | null): Promise<PreviewField> {
	if (value === null) return { state: 'missing' };
	if (typeof value === 'string' || value.size > maxPreviewBytes) return { state: 'invalid' };
	const bytes = new Uint8Array(await value.arrayBuffer());
	if (imageTypeOf(bytes) !== 'image/jpeg') return { state: 'invalid' };
	return { state: 'valid', bytes };
}

function problem(status: number, message: string): Response {
	return Response.json({ error: message }, { status });
}
