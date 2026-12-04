import { describe, expect, it } from 'vitest';
import { directionsUrl, inviteMissionFrom, inviteMissionOf } from './invite';
import { defaultMission, type Mission } from './mission';

const kalmarCastle = {
	name: 'Kalmar slott, Kalmar',
	latitude: 56.658012345,
	longitude: 16.355234567
};
const mission: Mission = { ...defaultMission, title: 'Fika på slottet', place: kalmarCastle };
const validContents = {
	title: 'Meet Tiberius',
	place: { name: 'Kalmar', latitude: 56.66, longitude: 16.36 }
};

describe('inviteMissionOf', () => {
	it('keeps what the invite page shows, without the format', () => {
		const shared = inviteMissionOf(mission, kalmarCastle);
		expect(shared.title).toBe('Fika på slottet');
		expect(shared).not.toHaveProperty('format');
	});

	it('keeps the place to about a metre', () => {
		expect(inviteMissionOf(mission, kalmarCastle).place).toEqual({
			name: 'Kalmar slott, Kalmar',
			latitude: 56.65801,
			longitude: 16.35523
		});
	});
});

describe('inviteMissionFrom', () => {
	it('reads back what inviteMissionOf made', () => {
		const shared = inviteMissionOf(mission, kalmarCastle);
		expect(inviteMissionFrom(JSON.parse(JSON.stringify(shared)))).toEqual(shared);
	});

	it('returns nothing without a valid place', () => {
		expect(inviteMissionFrom('just text')).toBeNull();
		expect(inviteMissionFrom({ ...validContents, place: undefined })).toBeNull();
		expect(
			inviteMissionFrom({
				...validContents,
				place: { name: 'Nowhere', latitude: 120, longitude: 0 }
			})
		).toBeNull();
	});

	it('cuts text to the form limits and replaces unknown choices with the defaults', () => {
		const invite = inviteMissionFrom({
			...validContents,
			title: 'X'.repeat(500),
			pinIcon: 'skull',
			accent: 'url(javascript:alert(1))',
			mapTheme: 'sunset',
			briefing: 42
		});
		expect(invite?.title).toHaveLength(28);
		expect(invite?.pinIcon).toBe(defaultMission.pinIcon);
		expect(invite?.accent).toBe(defaultMission.accent);
		expect(invite?.mapTheme).toBe('day');
		expect(invite?.briefing).toBe('');
	});

	it('carries the active cheat, and reads anything else as no cheat', () => {
		const withCheat = inviteMissionOf({ ...mission, cheat: 'fbi' }, kalmarCastle);
		expect(inviteMissionFrom(JSON.parse(JSON.stringify(withCheat)))?.cheat).toBe('fbi');
		expect(inviteMissionFrom({ ...validContents, cheat: 'godmode' })?.cheat).toBeNull();
		expect(inviteMissionFrom(validContents)?.cheat).toBeNull();
	});
});

describe('directionsUrl', () => {
	it('asks Google Maps for driving directions to the exact spot', () => {
		expect(directionsUrl({ name: 'Kalmar', latitude: 56.66, longitude: 16.36 })).toBe(
			'https://www.google.com/maps/dir/?api=1&destination=56.66%2C16.36&travelmode=driving'
		);
	});
});
