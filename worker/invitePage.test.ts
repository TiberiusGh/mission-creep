import { describe, expect, it } from 'vitest';
import { notFoundVariantFor } from '../src/mission/notFound';
import { escapedAttribute, linkPreviewFor, metaTagsFor, type LinkPreview } from './invitePage';
import { createInvite } from './invites';
import { fakeBindings } from './testing/fakeBindings';

const mission = {
	title: 'Non-Fungible Flat White',
	tagLine: 'Gas fees not included',
	briefing: 'Pay €14 in gas fees.',
	accent: '#C6A2F0',
	place: { name: 'Lincoln Road', latitude: 25.79065, longitude: -80.13908 }
};
const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xdb, 1, 2, 3]);

async function savedInvite(withPreview: boolean) {
	const { bindings } = fakeBindings();
	const form = new FormData();
	form.set('mission', JSON.stringify(mission));
	if (withPreview) form.set('preview', new Blob([jpeg]));
	const body = await new Response(form).arrayBuffer();
	const request = new Request('https://mission-creep.example/api/invites', {
		method: 'POST',
		body,
		headers: {
			'content-type': new Response(form).headers.get('content-type') ?? '',
			'content-length': String(body.byteLength)
		}
	});
	const { code } = (await (await createInvite(request, bindings)).json()) as { code: string };
	return { bindings, code };
}

describe('linkPreviewFor', () => {
	it('shows the mission, its colour and its stored picture', async () => {
		const { bindings, code } = await savedInvite(true);
		const preview = await linkPreviewFor(`/i/${code}`, bindings);
		expect(preview.found).toBe(true);
		expect(preview.title).toBe('Non-Fungible Flat White · Gas fees not included');
		expect(preview.description).toBe('Pay €14 in gas fees.');
		expect(preview.color).toBe('#C6A2F0');
		expect(preview.image?.path).toBe(`/api/invites/${code}/preview`);
	});

	it('leaves the picture out for an invite saved without one', async () => {
		const { bindings, code } = await savedInvite(false);
		expect((await linkPreviewFor(`/i/${code}`, bindings)).image).toBeNull();
	});

	it('shows the 404 version that the link decides, for codes nobody made', async () => {
		const { bindings } = fakeBindings();
		const path = '/i/k3Fq9xT2pLmZa8Rw0bYc1Q';
		const preview = await linkPreviewFor(path, bindings);
		expect(preview.found).toBe(false);
		expect(preview.image?.path).toBe(`/previews/not-found-${notFoundVariantFor(path)}.jpg`);
	});

	it('treats a damaged link as not found without asking the database', async () => {
		const { bindings } = fakeBindings();
		expect((await linkPreviewFor('/i/cut-off', bindings)).found).toBe(false);
	});
});

describe('metaTagsFor', () => {
	const preview: LinkPreview = {
		found: true,
		pageTitle: 'Tag · Mission Creep',
		title: 'Say "hi" <now>',
		description: '',
		color: '#F078A8',
		image: null
	};

	it('escapes what people typed so it stays inside the attribute', () => {
		const tags = metaTagsFor(preview, 'https://mission-creep.example/i/code');
		expect(tags).toContain('content="Say &quot;hi&quot; &lt;now&gt;"');
		expect(tags).not.toContain('<now>');
	});

	it('leaves out empty text, and asks for a small card without a picture', () => {
		const tags = metaTagsFor(preview, 'https://mission-creep.example/i/code');
		expect(tags).not.toContain('og:description');
		expect(tags).not.toContain('og:image');
		expect(tags).toContain('<meta name="twitter:card" content="summary" />');
	});

	it('points the picture at the full address', () => {
		const withImage = { ...preview, image: { path: '/api/invites/code/preview', alt: 'A map' } };
		const tags = metaTagsFor(withImage, 'https://mission-creep.example/i/code');
		expect(tags).toContain(
			'<meta property="og:image" content="https://mission-creep.example/api/invites/code/preview" />'
		);
		expect(tags).toContain('summary_large_image');
	});
});

describe('escapedAttribute', () => {
	it('escapes ampersands first, so nothing is escaped twice', () => {
		expect(escapedAttribute('&quot; & "')).toBe('&amp;quot; &amp; &quot;');
	});
});
