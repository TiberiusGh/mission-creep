import { isInviteCode } from '../src/mission/inviteCode';
import { createInvite, readInvite, readInvitePhoto } from './invites';

type Route =
	| { action: 'create' }
	| { action: 'read'; code: string }
	| { action: 'photo'; code: string }
	| { action: 'none' };

const invitePattern = /^\/api\/invites\/([^/]+)(\/photo)?$/;

export default {
	async fetch(request, env) {
		const route = routeFor(request.method, new URL(request.url).pathname);
		if (route.action === 'create') return createInvite(request, env);
		if (route.action === 'read') return readInvite(route.code, env);
		if (route.action === 'photo') return readInvitePhoto(route.code, env);
		return Response.json({ error: 'Not found.' }, { status: 404 });
	}
} satisfies ExportedHandler<Env>;

export function routeFor(method: string, pathname: string): Route {
	if (pathname === '/api/invites' && method === 'POST') return { action: 'create' };
	const match = invitePattern.exec(pathname);
	if (match === null || method !== 'GET' || !isInviteCode(match[1])) return { action: 'none' };
	return match[2] === undefined
		? { action: 'read', code: match[1] }
		: { action: 'photo', code: match[1] };
}
