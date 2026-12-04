import { isInviteCode } from '../src/mission/inviteCode';
import { invitePage, missingPage } from './invitePage';
import { movedAddress } from './movedAddress';
import {
	createInvite,
	readInvite,
	readInvitePhoto,
	readInvitePreview,
	type InviteBindings
} from './invites';

type Route =
	| { action: 'editor-page' }
	| { action: 'invite-page' }
	| { action: 'missing-page' }
	| { action: 'create' }
	| { action: 'read'; code: string }
	| { action: 'photo'; code: string }
	| { action: 'preview'; code: string }
	| { action: 'none' };

const invitePattern = /^\/api\/invites\/([^/]+)(?:\/(photo|preview))?$/;

export default {
	fetch: handleRequest
} satisfies ExportedHandler<Env>;

export async function handleRequest(request: Request, env: InviteBindings): Promise<Response> {
	const url = new URL(request.url);
	const moved = movedAddress(request.method, url);
	if (moved !== null) return Response.redirect(moved, 301);
	const route = routeFor(request.method, url.pathname);
	try {
		return await respond(route, request, env);
	} catch (error) {
		console.error(`The invite API failed (${route.action})`, error);
		return Response.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
	}
}

async function respond(route: Route, request: Request, env: InviteBindings): Promise<Response> {
	if (route.action === 'editor-page') return env.ASSETS.fetch(request);
	if (route.action === 'invite-page') return invitePage(request, env);
	if (route.action === 'missing-page') return missingPage(request, env);
	if (route.action === 'create') return createInvite(request, env);
	if (route.action === 'read') return readInvite(route.code, env);
	if (route.action === 'photo') return readInvitePhoto(route.code, env);
	if (route.action === 'preview') return readInvitePreview(route.code, env);
	return Response.json({ error: 'Not found.' }, { status: 404 });
}

export function routeFor(method: string, pathname: string): Route {
	const isApi = pathname.startsWith('/api/');
	if (!isApi && (method === 'GET' || method === 'HEAD')) return pageRouteFor(pathname);
	if (pathname === '/api/invites' && method === 'POST') return { action: 'create' };
	const match = invitePattern.exec(pathname);
	if (match === null || method !== 'GET' || !isInviteCode(match[1])) return { action: 'none' };
	const code = match[1];
	if (match[2] === 'photo') return { action: 'photo', code };
	if (match[2] === 'preview') return { action: 'preview', code };
	return { action: 'read', code };
}

function pageRouteFor(pathname: string): Route {
	if (pathname === '/') return { action: 'editor-page' };
	if (pathname.startsWith('/i/')) return { action: 'invite-page' };
	return { action: 'missing-page' };
}
