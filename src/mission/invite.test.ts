import { describe, expect, it } from 'vitest';
import {
	directionsUrl,
	inviteFromHash,
	inviteLinkFor,
	isInviteHash,
	maxLinkLength,
	photoThatFits
} from './invite';
import { defaultMission, type Mission } from './mission';

const kalmarCastle = {
	name: 'Kalmar slott, Kalmar',
	latitude: 56.658012345,
	longitude: 16.355234567
};
const mission: Mission = { ...defaultMission, title: 'Fika på slottet', place: kalmarCastle };
const pageUrl = 'https://mission-creep.example/?from=test#something';
const tinyJpeg = Uint8Array.from('\xFF\xD8\xFF\xE0rest', (character) => character.charCodeAt(0));
const tinyWebp = new TextEncoder().encode('RIFF\x10\x00\x00\x00WEBPVP8 ');

function hashOf(link: string): string {
	return new URL(link).hash;
}

async function hashFor(contents: unknown): Promise<string> {
	const json = new Blob([JSON.stringify(contents)]).stream();
	const compressed = await new Response(
		json.pipeThrough(new CompressionStream('deflate-raw'))
	).arrayBuffer();
	const base64 = btoa(String.fromCharCode(...new Uint8Array(compressed)));
	return `#invite=${base64.replaceAll('+', '-').replaceAll('/', '_')}`;
}

const validContents = {
	version: 1,
	title: 'Meet Tiberius',
	place: { name: 'Kalmar', latitude: 56.66, longitude: 16.36 }
};

describe('inviteLinkFor', () => {
	it('links to the front page with the invite after the #', async () => {
		const link = await inviteLinkFor(mission, kalmarCastle, pageUrl, []);
		expect(link.startsWith('https://mission-creep.example/#invite=')).toBe(true);
	});

	it('compresses the mission so a full one stays short', async () => {
		const longest: Mission = {
			...mission,
			title: 'T'.repeat(28),
			tagLine: 'A tag line that uses every one of its 40',
			briefing: 'Bring the speaker, the folding chairs and the good snacks. '
				.repeat(3)
				.slice(0, 160)
		};
		const link = await inviteLinkFor(longest, kalmarCastle, pageUrl, []);
		expect(link.length).toBeLessThan(500);
	});

	it('uses only characters that survive being pasted into a chat', async () => {
		const link = await inviteLinkFor(mission, kalmarCastle, pageUrl, []);
		expect(hashOf(link).slice('#invite='.length)).toMatch(/^[A-Za-z0-9_-]+$/);
	});
});

describe('inviteFromHash', () => {
	it('reads back the mission, without the format', async () => {
		const invite = await inviteFromHash(
			hashOf(await inviteLinkFor(mission, kalmarCastle, pageUrl, []))
		);
		expect(invite).toMatchObject({
			title: 'Fika på slottet',
			tagIcon: mission.tagIcon,
			tagLine: mission.tagLine,
			briefing: mission.briefing,
			pinStyle: mission.pinStyle,
			pinInitials: mission.pinInitials,
			pinIcon: mission.pinIcon,
			pinLabel: mission.pinLabel,
			accent: mission.accent,
			mapTheme: mission.mapTheme
		});
		expect(invite).not.toHaveProperty('format');
	});

	it('keeps the place to about a metre', async () => {
		const invite = await inviteFromHash(
			hashOf(await inviteLinkFor(mission, kalmarCastle, pageUrl, []))
		);
		expect(invite?.place).toEqual({
			name: 'Kalmar slott, Kalmar',
			latitude: 56.65801,
			longitude: 16.35523
		});
	});

	it('has no photo unless one was added', async () => {
		const invite = await inviteFromHash(
			hashOf(await inviteLinkFor(mission, kalmarCastle, pageUrl, []))
		);
		expect(invite?.photo).toBeNull();
	});

	it('carries a small JPEG or WebP photo as an image the page can show', async () => {
		const link = await inviteLinkFor(mission, kalmarCastle, pageUrl, [tinyJpeg]);
		expect((await inviteFromHash(hashOf(link)))?.photo).toBe(
			`data:image/jpeg;base64,${btoa('\xFF\xD8\xFF\xE0rest')}`
		);
		const webpLink = await inviteLinkFor(mission, kalmarCastle, pageUrl, [tinyWebp]);
		expect(
			(await inviteFromHash(hashOf(webpLink)))?.photo?.startsWith('data:image/webp;base64,')
		).toBe(true);
	});

	it('drops a photo that is not a JPEG or WebP, or is too big, but keeps the mission', async () => {
		const svg = new TextEncoder().encode('<svg onload="alert(1)"/>');
		const svgInvite = await inviteFromHash(
			hashOf(await inviteLinkFor(mission, kalmarCastle, pageUrl, [svg]))
		);
		expect(svgInvite?.title).toBe('Fika på slottet');
		expect(svgInvite?.photo).toBeNull();
		const huge = new Uint8Array(20000);
		huge.set(tinyJpeg);
		expect(
			(await inviteFromHash(hashOf(await inviteLinkFor(mission, kalmarCastle, pageUrl, [huge]))))
				?.photo
		).toBeNull();
	});

	it('ignores hashes that are not invites', async () => {
		expect(isInviteHash('#about')).toBe(false);
		expect(await inviteFromHash('')).toBeNull();
	});

	it('returns nothing for a damaged link', async () => {
		expect(await inviteFromHash('#invite=not-base64-%%%')).toBeNull();
		expect(await inviteFromHash('#invite=')).toBeNull();
		expect(await inviteFromHash(await hashFor('just text'))).toBeNull();
	});

	it('refuses a link that would unpack into something far bigger than a mission', async () => {
		const huge = { ...validContents, title: ' '.repeat(1_000_000) };
		expect(await inviteFromHash(await hashFor(huge))).toBeNull();
	});

	it('returns nothing for another version or a missing place', async () => {
		expect(await inviteFromHash(await hashFor({ ...validContents, version: 2 }))).toBeNull();
		expect(await inviteFromHash(await hashFor({ ...validContents, place: undefined }))).toBeNull();
		expect(
			await inviteFromHash(
				await hashFor({ ...validContents, place: { name: 'Nowhere', latitude: 120, longitude: 0 } })
			)
		).toBeNull();
	});

	it('cuts text to the form limits and replaces unknown choices with the defaults', async () => {
		const invite = await inviteFromHash(
			await hashFor({
				...validContents,
				title: 'X'.repeat(500),
				pinIcon: 'skull',
				accent: 'url(javascript:alert(1))',
				mapTheme: 'sunset',
				briefing: 42
			})
		);
		expect(invite?.title).toHaveLength(28);
		expect(invite?.pinIcon).toBe(defaultMission.pinIcon);
		expect(invite?.accent).toBe(defaultMission.accent);
		expect(invite?.mapTheme).toBe('day');
		expect(invite?.briefing).toBe('');
	});
});

describe('photo choices', () => {
	function photoOfLength(length: number): Uint8Array {
		const photo = new Uint8Array(length);
		photo.set(tinyJpeg);
		return photo;
	}

	it('takes the best photo that still fits', () => {
		const choices = [photoOfLength(1500), photoOfLength(1100), photoOfLength(700)];
		expect(photoThatFits(choices, 1500)).toBe(choices[1]);
	});

	it('takes the smallest photo when none fits, and nothing when there is none', () => {
		const choices = [photoOfLength(1500), photoOfLength(1100)];
		expect(photoThatFits(choices, 100)).toBe(choices[1]);
		expect(photoThatFits([], 1000)).toBeNull();
	});

	it(`keeps a link with a photo within ${maxLinkLength} characters`, async () => {
		const choices = [1800, 1500, 1300, 1150, 1000, 850, 700].map(photoOfLength);
		const link = await inviteLinkFor(mission, kalmarCastle, pageUrl, choices);
		expect(link.length).toBeLessThanOrEqual(maxLinkLength);
		expect(link.length).toBeGreaterThan(maxLinkLength - 250);
		expect((await inviteFromHash(hashOf(link)))?.photo).not.toBeNull();
	});
});

describe('directionsUrl', () => {
	it('asks Google Maps for driving directions to the exact spot', async () => {
		expect(directionsUrl({ name: 'Kalmar', latitude: 56.66, longitude: 16.36 })).toBe(
			'https://www.google.com/maps/dir/?api=1&destination=56.66%2C16.36&travelmode=driving'
		);
	});
});
