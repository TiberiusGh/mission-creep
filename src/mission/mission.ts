import type { Place } from './places';

export type MissionFormat = 'story' | 'post' | 'wide';
export type MapTheme = 'day' | 'night';
export type TagIcon = 'info' | 'heart' | 'cash' | 'clock';
export type PinIcon = 'question' | 'bolt' | 'heart' | 'cart' | 'wrench' | 'coffee' | 'star';

export interface Mission {
	title: string;
	tagIcon: TagIcon;
	tagLine: string;
	briefing: string;
	pinStyle: 'initials' | 'icon';
	pinInitials: string;
	pinIcon: PinIcon;
	pinLabel: string;
	format: MissionFormat;
	accent: string;
	mapTheme: MapTheme;
	place: Place | null;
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
	place: null
};
