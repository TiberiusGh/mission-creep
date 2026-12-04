import { describe, expect, it, vi } from 'vitest';
import { fakeBindings } from './testing/fakeBindings';
import { handleRequest, routeFor } from './index';
import {
	createInvite,
	readInvite,
	readInvitePhoto,
	readInvitePreview,
	type InviteBindings
} from './invites';

const mission = {
	title: 'Meet Tiberius',
	briefing: 'Bring snacks.',
	place: { name: 'Kalmar slott, Kalmar', latitude: 56.65801, longitude: 16.35523 }
};
const webp = Uint8Array.from('RIFF\x10\x00\x00\x00WEBPVP8 data', (character) =>
	character.charCodeAt(0)
);
const png = Uint8Array.from('\x89PNG\r\n\x1a\nrest', (character) => character.charCodeAt(0));
const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xdb, 1, 2, 3]);

async function postRequest(form: FormData): Promise<Request> {
	const encoded = new Response(form);
	const body = await encoded.arrayBuffer();
	return new Request('https://mission-creep.example/api/invites', {
		method: 'POST',
		body,
		headers: {
			'content-type': encoded.headers.get('content-type') ?? '',
			'content-length': String(body.byteLength),
			'cf-connecting-ip': '203.0.113.7'
		}
	});
}

function inviteForm(missionContents: unknown, photo?: Uint8Array, preview?: Uint8Array): FormData {
	const form = new FormData();
	form.set('mission', JSON.stringify(missionContents));
	if (photo !== undefined) form.set('photo', new Blob([photo.slice()]));
	if (preview !== undefined) form.set('preview', new Blob([preview.slice()]));
	return form;
}

describe('creating and reading an invite', () => {
	it('stores the mission and photo under a new code and gives them back', async () => {
		const { bindings } = fakeBindings();
		const created = await createInvite(await postRequest(inviteForm(mission, webp)), bindings);
		expect(created.status).toBe(201);
		const { code } = (await created.json()) as { code: string };
		expect(code).toMatch(/^[A-Za-z0-9_-]{22}$/);

		const read = await readInvite(code, bindings);
		const body = (await read.json()) as { mission: { title: string }; hasPhoto: boolean };
		expect(body.mission.title).toBe('Meet Tiberius');
		expect(body.hasPhoto).toBe(true);

		const photo = await readInvitePhoto(code, bindings);
		expect(photo.headers.get('content-type')).toBe('image/webp');
		expect(new Uint8Array(await photo.arrayBuffer())).toEqual(webp);
	});

	it('works without a photo', async () => {
		const { bindings } = fakeBindings();
		const created = await createInvite(await postRequest(inviteForm(mission)), bindings);
		const { code } = (await created.json()) as { code: string };
		const body = (await (await readInvite(code, bindings)).json()) as { hasPhoto: boolean };
		expect(body.hasPhoto).toBe(false);
		expect((await readInvitePhoto(code, bindings)).status).toBe(404);
	});

	it('stores the link preview picture and gives it back as a JPEG', async () => {
		const { bindings } = fakeBindings();
		const form = inviteForm(mission, undefined, jpeg);
		const created = await createInvite(await postRequest(form), bindings);
		const { code } = (await created.json()) as { code: string };

		const preview = await readInvitePreview(code, bindings);
		expect(preview.headers.get('content-type')).toBe('image/jpeg');
		expect(new Uint8Array(await preview.arrayBuffer())).toEqual(jpeg);
	});

	it('answers 404 for the preview of an invite made without one', async () => {
		const { bindings } = fakeBindings();
		const created = await createInvite(await postRequest(inviteForm(mission)), bindings);
		const { code } = (await created.json()) as { code: string };
		expect((await readInvitePreview(code, bindings)).status).toBe(404);
	});

	it('answers 404 for a code nobody made', async () => {
		const { bindings } = fakeBindings();
		expect((await readInvite('k3Fq9xT2pLmZa8Rw0bYc1Q', bindings)).status).toBe(404);
	});
});

describe('refusing bad invites', () => {
	it('stops a visitor who creates too many at once', async () => {
		const { bindings, rows } = fakeBindings(false);
		const response = await createInvite(await postRequest(inviteForm(mission)), bindings);
		expect(response.status).toBe(429);
		expect(rows.size).toBe(0);
	});

	it('refuses a mission without a valid place', async () => {
		const { bindings, rows } = fakeBindings();
		const response = await createInvite(await postRequest(inviteForm({ title: 'X' })), bindings);
		expect(response.status).toBe(400);
		expect(rows.size).toBe(0);
	});

	it('refuses a photo that is not a JPEG or WebP', async () => {
		const { bindings, rows } = fakeBindings();
		const response = await createInvite(await postRequest(inviteForm(mission, png)), bindings);
		expect(response.status).toBe(400);
		expect(rows.size).toBe(0);
	});

	it('refuses a photo that is too big', async () => {
		const { bindings } = fakeBindings();
		const huge = new Uint8Array(70_000);
		huge.set(webp);
		const response = await createInvite(await postRequest(inviteForm(mission, huge)), bindings);
		expect(response.status).toBe(400);
	});

	it('refuses a link preview that is not a JPEG', async () => {
		const { bindings, rows } = fakeBindings();
		const form = inviteForm(mission, undefined, webp);
		const response = await createInvite(await postRequest(form), bindings);
		expect(response.status).toBe(400);
		expect(rows.size).toBe(0);
	});

	it('refuses a request without a size or with a huge one', async () => {
		const { bindings } = fakeBindings();
		const request = await postRequest(inviteForm(mission));
		const withoutSize = new Request(request, {
			headers: { 'content-type': 'multipart/form-data' }
		});
		expect((await createInvite(withoutSize, bindings)).status).toBe(413);
	});
});

describe('routeFor', () => {
	const code = 'k3Fq9xT2pLmZa8Rw0bYc1Q';

	it('sends each address to the right action', () => {
		expect(routeFor('POST', '/api/invites')).toEqual({ action: 'create' });
		expect(routeFor('GET', `/api/invites/${code}`)).toEqual({ action: 'read', code });
		expect(routeFor('GET', `/api/invites/${code}/photo`)).toEqual({ action: 'photo', code });
		expect(routeFor('GET', `/api/invites/${code}/preview`)).toEqual({ action: 'preview', code });
	});

	it('answers every invite page, including broken links', () => {
		expect(routeFor('GET', `/i/${code}`)).toEqual({ action: 'invite-page' });
		expect(routeFor('HEAD', `/i/${code}`)).toEqual({ action: 'invite-page' });
		expect(routeFor('GET', '/i/broken')).toEqual({ action: 'invite-page' });
		expect(routeFor('POST', `/i/${code}`)).toEqual({ action: 'none' });
	});

	it('serves the editor at the root', () => {
		expect(routeFor('GET', '/')).toEqual({ action: 'editor-page' });
	});

	it('answers addresses that match no file with the 404 page', () => {
		expect(routeFor('GET', '/asdf')).toEqual({ action: 'missing-page' });
		expect(routeFor('GET', '/api/nothing')).toEqual({ action: 'none' });
	});

	it('ignores anything else, including codes the server could not have made', () => {
		expect(routeFor('GET', '/api/invites')).toEqual({ action: 'none' });
		expect(routeFor('DELETE', `/api/invites/${code}`)).toEqual({ action: 'none' });
		expect(routeFor('GET', '/api/invites/1')).toEqual({ action: 'none' });
	});
});

describe('when something fails', () => {
	const code = 'k3Fq9xT2pLmZa8Rw0bYc1Q';
	const brokenBindings = {
		DB: {
			prepare() {
				throw new Error('D1_ERROR: no such table: invites');
			}
		},
		INVITE_CREATION_LIMIT: { limit: async () => ({ success: true }) }
	} as unknown as InviteBindings;

	it('answers 500 and logs one line with the action and the error', async () => {
		const logError = vi.spyOn(console, 'error').mockImplementation(() => {});
		const request = new Request(`https://mission-creep.example/api/invites/${code}`);

		const response = await handleRequest(request, brokenBindings);

		expect(response.status).toBe(500);
		expect(logError).toHaveBeenCalledTimes(1);
		expect(logError).toHaveBeenCalledWith('The invite API failed (read)', expect.any(Error));
		logError.mockRestore();
	});

	it('logs nothing for an ordinary refusal', async () => {
		const logError = vi.spyOn(console, 'error').mockImplementation(() => {});
		const request = new Request('https://mission-creep.example/api/invites/nope');

		const response = await handleRequest(request, brokenBindings);

		expect(response.status).toBe(404);
		expect(logError).not.toHaveBeenCalled();
		logError.mockRestore();
	});
});
