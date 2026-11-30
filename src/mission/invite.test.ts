import { describe, expect, it } from 'vitest';
import { directionsUrl, inviteFromHash, inviteLinkFor, isInviteHash } from './invite';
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

function hashFor(contents: unknown): string {
	const json = JSON.stringify(contents);
	const binary = Array.from(new TextEncoder().encode(json), (byte) => String.fromCharCode(byte));
	return `#invite=${btoa(binary.join(''))}`;
}

const validContents = {
	version: 1,
	title: 'Meet Tiberius',
	place: { name: 'Kalmar', latitude: 56.66, longitude: 16.36 }
};

describe('inviteLinkFor', () => {
	it('links to the front page with the invite after the #', () => {
		const link = inviteLinkFor(mission, kalmarCastle, pageUrl, null);
		expect(link.startsWith('https://mission-creep.example/#invite=')).toBe(true);
	});

	it('uses only characters that survive being pasted into a chat', () => {
		const link = inviteLinkFor(mission, kalmarCastle, pageUrl, null);
		expect(hashOf(link).slice('#invite='.length)).toMatch(/^[A-Za-z0-9_-]+$/);
	});
});

describe('inviteFromHash', () => {
	it('reads back the mission, without the format', () => {
		const invite = inviteFromHash(hashOf(inviteLinkFor(mission, kalmarCastle, pageUrl, null)));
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

	it('keeps the place to about a metre', () => {
		const invite = inviteFromHash(hashOf(inviteLinkFor(mission, kalmarCastle, pageUrl, null)));
		expect(invite?.place).toEqual({
			name: 'Kalmar slott, Kalmar',
			latitude: 56.65801,
			longitude: 16.35523
		});
	});

	it('has no photo unless one was added', () => {
		const invite = inviteFromHash(hashOf(inviteLinkFor(mission, kalmarCastle, pageUrl, null)));
		expect(invite?.photo).toBeNull();
	});

	it('carries a small JPEG or WebP photo as an image the page can show', () => {
		const link = inviteLinkFor(mission, kalmarCastle, pageUrl, tinyJpeg);
		expect(inviteFromHash(hashOf(link))?.photo).toBe(
			`data:image/jpeg;base64,${btoa('\xFF\xD8\xFF\xE0rest')}`
		);
		const webpLink = inviteLinkFor(mission, kalmarCastle, pageUrl, tinyWebp);
		expect(inviteFromHash(hashOf(webpLink))?.photo?.startsWith('data:image/webp;base64,')).toBe(
			true
		);
	});

	it('drops a photo that is not a JPEG or WebP, or is too big, but keeps the mission', () => {
		const svg = new TextEncoder().encode('<svg onload="alert(1)"/>');
		const svgInvite = inviteFromHash(hashOf(inviteLinkFor(mission, kalmarCastle, pageUrl, svg)));
		expect(svgInvite?.title).toBe('Fika på slottet');
		expect(svgInvite?.photo).toBeNull();
		const huge = new Uint8Array(20000);
		huge.set(tinyJpeg);
		expect(
			inviteFromHash(hashOf(inviteLinkFor(mission, kalmarCastle, pageUrl, huge)))?.photo
		).toBeNull();
	});

	it('ignores hashes that are not invites', () => {
		expect(isInviteHash('#about')).toBe(false);
		expect(inviteFromHash('')).toBeNull();
	});

	it('returns nothing for a damaged link', () => {
		expect(inviteFromHash('#invite=not-base64-%%%')).toBeNull();
		expect(inviteFromHash('#invite=')).toBeNull();
		expect(inviteFromHash(hashFor('just text'))).toBeNull();
	});

	it('returns nothing for another version or a missing place', () => {
		expect(inviteFromHash(hashFor({ ...validContents, version: 2 }))).toBeNull();
		expect(inviteFromHash(hashFor({ ...validContents, place: undefined }))).toBeNull();
		expect(
			inviteFromHash(
				hashFor({ ...validContents, place: { name: 'Nowhere', latitude: 120, longitude: 0 } })
			)
		).toBeNull();
	});

	it('cuts text to the form limits and replaces unknown choices with the defaults', () => {
		const invite = inviteFromHash(
			hashFor({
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

describe('directionsUrl', () => {
	it('asks Google Maps for driving directions to the exact spot', () => {
		expect(directionsUrl({ name: 'Kalmar', latitude: 56.66, longitude: 16.36 })).toBe(
			'https://www.google.com/maps/dir/?api=1&destination=56.66%2C16.36&travelmode=driving'
		);
	});
});
