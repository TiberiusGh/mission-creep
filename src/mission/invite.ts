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

export type Invite = Omit<Mission, 'format' | 'place'> & { place: Place; photo: string | null };

const inviteVersion = 1;
const maxPhotoBytes = 8000;
const placeNameLimit = 120;
const coordinateDecimals = 5;
const accentColours = accentPresets.map((preset) => preset.hex);

export function inviteLinkFor(
	mission: Mission,
	place: Place,
	pageUrl: string,
	photo: Uint8Array | null
): string {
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
	const parameters = new URLSearchParams({ invite: base64UrlOfText(JSON.stringify(contents)) });
	if (photo !== null) parameters.set('photo', base64UrlOf(photo));
	const link = new URL('/', pageUrl);
	link.hash = parameters.toString();
	return link.toString();
}

export function isInviteHash(hash: string): boolean {
	return hashParameters(hash).has('invite');
}

export function inviteFromHash(hash: string): Invite | null {
	const parameters = hashParameters(hash);
	const encodedInvite = parameters.get('invite');
	if (encodedInvite === null) return null;
	try {
		const invite = inviteFromContents(JSON.parse(textOfBase64Url(encodedInvite)));
		if (invite === null) return null;
		return { ...invite, photo: photoFrom(parameters.get('photo')) };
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

function inviteFromContents(contents: unknown): Omit<Invite, 'photo'> | null {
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

function hashParameters(hash: string): URLSearchParams {
	return new URLSearchParams(hash.replace(/^#/, ''));
}

function photoFrom(encoded: string | null): string | null {
	if (encoded === null) return null;
	try {
		const bytes = bytesOfBase64Url(encoded);
		if (bytes.length > maxPhotoBytes) return null;
		const type = imageTypeOf(bytes);
		if (type === null) return null;
		return `data:${type};base64,${btoa(binaryOf(bytes))}`;
	} catch {
		return null;
	}
}

function imageTypeOf(bytes: Uint8Array): 'image/jpeg' | 'image/webp' | null {
	const header = binaryOf(bytes.subarray(0, 12));
	if (header.startsWith('\xFF\xD8\xFF')) return 'image/jpeg';
	if (header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP') return 'image/webp';
	return null;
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

function base64UrlOfText(text: string): string {
	return base64UrlOf(new TextEncoder().encode(text));
}

function textOfBase64Url(encoded: string): string {
	return new TextDecoder('utf-8', { fatal: true }).decode(bytesOfBase64Url(encoded));
}

function base64UrlOf(bytes: Uint8Array): string {
	return btoa(binaryOf(bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function bytesOfBase64Url(encoded: string): Uint8Array {
	const binary = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'));
	return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function binaryOf(bytes: Uint8Array): string {
	return Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
}
