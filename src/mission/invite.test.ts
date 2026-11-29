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
		const link = inviteLinkFor(mission, kalmarCastle, pageUrl);
		expect(link.startsWith('https://mission-creep.example/#invite=')).toBe(true);
	});

	it('uses only characters that survive being pasted into a chat', () => {
		const link = inviteLinkFor(mission, kalmarCastle, pageUrl);
		expect(hashOf(link).slice('#invite='.length)).toMatch(/^[A-Za-z0-9_-]+$/);
	});
});

describe('inviteFromHash', () => {
	it('reads back the mission, without the format', () => {
		const invite = inviteFromHash(hashOf(inviteLinkFor(mission, kalmarCastle, pageUrl)));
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
		const invite = inviteFromHash(hashOf(inviteLinkFor(mission, kalmarCastle, pageUrl)));
		expect(invite?.place).toEqual({
			name: 'Kalmar slott, Kalmar',
			latitude: 56.65801,
			longitude: 16.35523
		});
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
