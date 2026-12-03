import { slug } from '../lib/slug';
import type { Invite } from '../mission/invite';
import type { Mission } from '../mission/mission';
import { loadMapAndFonts, paintMission } from '../render/renderMission';
import { pngFile } from './imageFile';

export async function storyImageOf(invite: Invite): Promise<File> {
	const mission = storyMissionOf(invite);
	const [{ map }, portrait] = await Promise.all([
		loadMapAndFonts(mission),
		portraitOf(invite.photoUrl)
	]);
	const canvas = document.createElement('canvas');
	paintMission(canvas, mission, map, portrait);
	return pngFile(canvas, `${slug(mission.title)}.png`);
}

function storyMissionOf(invite: Invite): Mission {
	return { ...invite, format: 'story' };
}

async function portraitOf(photoUrl: string | null): Promise<ImageBitmap | null> {
	if (photoUrl === null) return null;
	const response = await fetch(photoUrl);
	if (!response.ok) return null;
	return createImageBitmap(await response.blob());
}
