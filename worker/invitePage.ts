import type { Invite } from '../src/mission/invite';
import { inviteMissionFrom } from '../src/mission/invite';
import { inviteCodeFromPath } from '../src/mission/inviteCode';
import { notFoundVariantFor, type NotFoundVariant } from '../src/mission/notFound';
import type { InviteBindings } from './invites';

export interface LinkPreview {
	found: boolean;
	pageTitle: string;
	title: string;
	description: string;
	color: string;
	image: { path: string; alt: string } | null;
}

type PreviewedMission = Pick<Invite, 'title' | 'tagLine' | 'briefing' | 'accent'>;

const notFoundPageTitle = 'Not found · Mission Creep';

const missingInvitePreviews: Record<NotFoundVariant, LinkPreview> = {
	'mission-failed': {
		found: false,
		pageTitle: notFoundPageTitle,
		title: 'Mission failed',
		description: 'The invite was deleted, or the link got cut off on its way to you.',
		color: '#F078A8',
		image: {
			path: '/previews/not-found-mission-failed.jpg',
			alt: 'Mission failed, written over a blurred map'
		}
	},
	seized: {
		found: false,
		pageTitle: notFoundPageTitle,
		title: '[Redacted] · Seized by the Federal Bureau of Invitations',
		description: 'This invite has been seized. Nothing to see here.',
		color: '#E5484D',
		image: {
			path: '/previews/not-found-seized.jpg',
			alt: 'A redacted mission card, stamped Seized'
		}
	},
	'off-the-map': {
		found: false,
		pageTitle: notFoundPageTitle,
		title: 'Off the map',
		description:
			'This mission could not be found. Head back to the editor and make one of your own.',
		color: '#F078A8',
		image: {
			path: '/previews/not-found-off-the-map.jpg',
			alt: 'A question mark pin labelled 404 on a zoomed-out map'
		}
	}
};

export async function invitePage(request: Request, env: InviteBindings): Promise<Response> {
	const url = new URL(request.url);
	const [shell, preview] = await Promise.all([
		env.ASSETS.fetch(new URL('/', url)),
		linkPreviewOrNull(url.pathname, env)
	]);
	if (preview === null) return withoutIndexing(shell, shell.status);
	const page = withLinkPreview(shell, preview, url.origin + url.pathname);
	return withoutIndexing(page, preview.found ? 200 : 404);
}

export async function missingPage(request: Request, env: InviteBindings): Promise<Response> {
	const shell = await env.ASSETS.fetch(new URL('/', request.url));
	const page = new HTMLRewriter()
		.on('title', {
			element(title) {
				title.setInnerContent(notFoundPageTitle);
			}
		})
		.transform(shell);
	return withoutIndexing(page, 404);
}

export async function linkPreviewFor(path: string, env: InviteBindings): Promise<LinkPreview> {
	const missing = missingInvitePreviews[notFoundVariantFor(path)];
	const code = inviteCodeFromPath(path);
	if (code === null) return missing;
	const row = await env.DB.prepare(
		'SELECT mission, preview IS NOT NULL AS has_preview FROM invites WHERE code = ?'
	)
		.bind(code)
		.first<{ mission: string; has_preview: number }>();
	if (row === null) return missing;
	const mission = inviteMissionFrom(JSON.parse(row.mission));
	if (mission === null) return missing;
	return foundInvitePreview(mission, code, row.has_preview === 1);
}

export function metaTagsFor(preview: LinkPreview, pageUrl: string): string {
	const origin = new URL(pageUrl).origin;
	const properties: [string, string][] = [
		['og:site_name', 'Mission Creep'],
		['og:type', 'website'],
		['og:url', pageUrl],
		['og:title', preview.title],
		['og:description', preview.description],
		...imageProperties(preview.image, origin)
	];
	const tags = properties
		.filter(([, content]) => content !== '')
		.map(
			([property, content]) =>
				`<meta property="${property}" content="${escapedAttribute(content)}" />`
		);
	const card = preview.image === null ? 'summary' : 'summary_large_image';
	return [...tags, `<meta name="twitter:card" content="${card}" />`].join('');
}

export function escapedAttribute(text: string): string {
	return text
		.replaceAll('&', '&amp;')
		.replaceAll('"', '&quot;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;');
}

async function linkPreviewOrNull(path: string, env: InviteBindings): Promise<LinkPreview | null> {
	try {
		return await linkPreviewFor(path, env);
	} catch (error) {
		console.error('The invite page could not read the invite', error);
		return null;
	}
}

function foundInvitePreview(
	mission: PreviewedMission,
	code: string,
	hasPicture: boolean
): LinkPreview {
	return {
		found: true,
		pageTitle: `${mission.title} · Mission Creep`,
		title: mission.tagLine === '' ? mission.title : `${mission.title} · ${mission.tagLine}`,
		description: mission.briefing,
		color: mission.accent,
		image: hasPicture
			? { path: `/api/invites/${code}/preview`, alt: `${mission.title}, on a map` }
			: null
	};
}

function imageProperties(image: LinkPreview['image'], origin: string): [string, string][] {
	if (image === null) return [];
	return [
		['og:image', origin + image.path],
		['og:image:type', 'image/jpeg'],
		['og:image:width', '1200'],
		['og:image:height', '630'],
		['og:image:alt', image.alt]
	];
}

function withLinkPreview(shell: Response, preview: LinkPreview, pageUrl: string): Response {
	return new HTMLRewriter()
		.on('meta[property^="og:"]', { element: removeTheSitesTag })
		.on('meta[name^="twitter:"]', { element: removeTheSitesTag })
		.on('title', {
			element(title) {
				title.setInnerContent(preview.pageTitle);
			}
		})
		.on('meta[name="description"]', {
			element(meta) {
				if (preview.description !== '') meta.setAttribute('content', preview.description);
			}
		})
		.on('link[rel="canonical"]', {
			element(link) {
				link.setAttribute('href', pageUrl);
			}
		})
		.on('meta[name="theme-color"]', {
			element(meta) {
				meta.setAttribute('content', preview.color);
			}
		})
		.on('head', {
			element(head) {
				head.append(metaTagsFor(preview, pageUrl), { html: true });
			}
		})
		.transform(shell);
}

function removeTheSitesTag(meta: Element) {
	meta.remove();
}

function withoutIndexing(page: Response, status: number): Response {
	const headers = new Headers(page.headers);
	headers.delete('ETag');
	headers.set('X-Robots-Tag', 'noindex');
	return new Response(page.body, { status, headers });
}
