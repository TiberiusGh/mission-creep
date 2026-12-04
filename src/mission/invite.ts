import { isRecord } from '../lib/isRecord';
import { isCheat } from './cheats';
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

type InviteMission = Omit<Mission, 'format' | 'place'> & { place: Place };
export type Invite = InviteMission & { photoUrl: string | null };

const placeNameLimit = 120;
const coordinateDecimals = 5;
const accentColours = accentPresets.map((preset) => preset.hex);

export function inviteMissionOf(mission: Mission, place: Place): InviteMission {
	return {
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
		cheat: mission.cheat,
		place: {
			name: place.name,
			latitude: roundedCoordinate(place.latitude),
			longitude: roundedCoordinate(place.longitude)
		}
	};
}

export function inviteMissionFrom(contents: unknown): InviteMission | null {
	if (!isRecord(contents)) return null;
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
		place,
		cheat: isCheat(contents.cheat) ? contents.cheat : null
	};
}

export function directionsUrl(place: Place): string {
	const parameters = new URLSearchParams({
		api: '1',
		destination: `${place.latitude},${place.longitude}`,
		travelmode: 'driving'
	});
	return `https://www.google.com/maps/dir/?${parameters}`;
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

function roundedCoordinate(value: number): number {
	return Number(value.toFixed(coordinateDecimals));
}
