import type { Cheat } from './cheats';
import type { Place } from './places';

export type MissionFormat = 'story' | 'post' | 'wide';

export const mapThemes = ['day', 'night'] as const;
export type MapTheme = (typeof mapThemes)[number];

export const tagIcons = ['info', 'heart', 'cash', 'clock'] as const;
export type TagIcon = (typeof tagIcons)[number];

export const pinStyles = ['initials', 'icon'] as const;
type PinStyle = (typeof pinStyles)[number];

export const pinIcons = ['question', 'bolt', 'heart', 'cart', 'wrench', 'coffee', 'star'] as const;
export type PinIcon = (typeof pinIcons)[number];

export interface Mission {
	title: string;
	tagIcon: TagIcon;
	tagLine: string;
	briefing: string;
	pinStyle: PinStyle;
	pinInitials: string;
	pinIcon: PinIcon;
	pinLabel: string;
	format: MissionFormat;
	accent: string;
	mapTheme: MapTheme;
	place: Place | null;
	cheat: Cheat | null;
}

export const missionLimits = {
	title: 28,
	tagLine: 40,
	briefing: 160,
	pinInitials: 2,
	pinLabel: 18
} as const;

export const formatSizes: Record<MissionFormat, { width: number; height: number }> = {
	story: { width: 1080, height: 1920 },
	post: { width: 1080, height: 1080 },
	wide: { width: 1920, height: 1080 }
};

export const accentPresets = [
	{ name: 'Pink', hex: '#F078A8' },
	{ name: 'Lavender', hex: '#C6A2F0' },
	{ name: 'Green', hex: '#B8E0B8' }
] as const;

export const defaultMission: Mission = {
	title: 'Meet Tiberius',
	tagIcon: 'info',
	tagLine: 'Bring snacks',
	briefing:
		'Having secured a grill and two bags of charcoal, meet Tiberius in the backyard before the burgers burn.',
	pinStyle: 'initials',
	pinInitials: 'T',
	pinIcon: 'question',
	pinLabel: 'Sat 19:00',
	format: 'story',
	accent: accentPresets[0].hex,
	mapTheme: 'day',
	place: null,
	cheat: null
};
