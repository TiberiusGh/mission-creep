import { slug } from '../lib/slug';
import type { Invite } from '../mission/invite';
import type { Mission } from '../mission/mission';
import { paintCapturedView, type CapturedView } from '../render/renderMission';
import { pngFile } from './imageFile';

export async function imageOfView(invite: Invite, view: CapturedView): Promise<File> {
	const mission = missionOf(invite);
	const portrait = await portraitOf(invite.photoUrl);
	const canvas = document.createElement('canvas');
	await paintCapturedView(canvas, mission, view, portrait);
	return pngFile(canvas, `${slug(mission.title)}.png`);
}

function missionOf(invite: Invite): Mission {
	return { ...invite, format: 'story' };
}

async function portraitOf(photoUrl: string | null): Promise<ImageBitmap | null> {
	if (photoUrl === null) return null;
	const response = await fetch(photoUrl);
	if (!response.ok) return null;
	return createImageBitmap(await response.blob());
}
