import {
	accentPresets,
	defaultMission,
	mapThemes,
	missionLimits,
	pinIcons,
	pinStyles,
	tagIcons,
	type Mission
} from './mission';
import type { Place } from './places';

export type Invite = Omit<Mission, 'format' | 'place'> & { place: Place };

const inviteVersion = 1;
const hashPrefix = '#invite=';
const placeNameLimit = 120;
const coordinateDecimals = 5;
const accentColours = accentPresets.map((preset) => preset.hex);

export function inviteLinkFor(mission: Mission, place: Place, pageUrl: string): string {
	const contents = {
		version: inviteVersion,
		title: mission.title,
		tagIcon: mission.tagIcon,
		tagLine: mission.tagLine,
		briefing: mission.briefing,
		pinStyle: mission.pinStyle,
		pinInitials: mission.pinInitials,
		pinIcon: mission.pinIcon,
		pinLabel: mission.pinLabel,
		accent: mission.accent,
		mapTheme: mission.mapTheme,
		place: {
			name: place.name,
			latitude: roundedCoordinate(place.latitude),
			longitude: roundedCoordinate(place.longitude)
		}
	};
	const link = new URL('/', pageUrl);
	link.hash = hashPrefix + base64UrlOf(JSON.stringify(contents));
	return link.toString();
}

export function isInviteHash(hash: string): boolean {
	return hash.startsWith(hashPrefix);
}

export function inviteFromHash(hash: string): Invite | null {
	if (!isInviteHash(hash)) return null;
	try {
		return inviteFromContents(JSON.parse(textFromBase64Url(hash.slice(hashPrefix.length))));
	} catch {
		return null;
	}
}

export function directionsUrl(place: Place): string {
	const parameters = new URLSearchParams({
		api: '1',
		destination: `${place.latitude},${place.longitude}`,
		travelmode: 'driving'
	});
	return `https://www.google.com/maps/dir/?${parameters}`;
}

function inviteFromContents(contents: unknown): Invite | null {
	if (!isRecord(contents) || contents.version !== inviteVersion) return null;
	const place = placeFrom(contents.place);
	if (place === null) return null;
	return {
		title: textFrom(contents.title, missionLimits.title),
		tagIcon: oneOf(contents.tagIcon, tagIcons, defaultMission.tagIcon),
		tagLine: textFrom(contents.tagLine, missionLimits.tagLine),
		briefing: textFrom(contents.briefing, missionLimits.briefing),
		pinStyle: oneOf(contents.pinStyle, pinStyles, defaultMission.pinStyle),
		pinInitials: textFrom(contents.pinInitials, missionLimits.pinInitials),
		pinIcon: oneOf(contents.pinIcon, pinIcons, defaultMission.pinIcon),
		pinLabel: textFrom(contents.pinLabel, missionLimits.pinLabel),
		accent: oneOf(contents.accent, accentColours, defaultMission.accent),
		mapTheme: oneOf(contents.mapTheme, mapThemes, defaultMission.mapTheme),
		place
	};
}

function placeFrom(value: unknown): Place | null {
	if (!isRecord(value)) return null;
	const { name, latitude, longitude } = value;
	if (typeof name !== 'string' || name.trim() === '') return null;
	if (typeof latitude !== 'number' || Math.abs(latitude) > 90) return null;
	if (typeof longitude !== 'number' || Math.abs(longitude) > 180) return null;
	return { name: name.slice(0, placeNameLimit), latitude, longitude };
}

function textFrom(value: unknown, limit: number): string {
	return typeof value === 'string' ? value.slice(0, limit) : '';
}

function oneOf<Option extends string>(
	value: unknown,
	options: readonly Option[],
	fallback: Option
): Option {
	return options.find((option) => option === value) ?? fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

function roundedCoordinate(value: number): number {
	return Number(value.toFixed(coordinateDecimals));
}

function base64UrlOf(text: string): string {
	const bytes = new TextEncoder().encode(text);
	const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
	return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function textFromBase64Url(encoded: string): string {
	const binary = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'));
	const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
	return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}
