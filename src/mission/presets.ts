import type { Mission } from './mission';

type PresetMission = Omit<Mission, 'format' | 'place'>;

const pink = '#F078A8';
const lavender = '#C6A2F0';
const green = '#B8E0B8';

export const presetMissions: PresetMission[] = [
	{
		title: 'Proof of Steak',
		tagIcon: 'cash',
		tagLine: 'Gas fees not included',
		briefing:
			"Every burger here is minted on the blockchain. You can't eat it, but you own a receipt saying you could have. Bring a wallet, a seed phrase and a fork.",
		pinStyle: 'initials',
		pinInitials: 'W3',
		pinIcon: 'star',
		pinLabel: 'Sat 18:00',
		accent: lavender,
		mapTheme: 'night'
	},
	{
		title: 'Vibes-Driven Development',
		tagIcon: 'info',
		tagLine: 'No tests. Only vibes.',
		briefing:
			'Describe the app to the AI. Accept every change. Ship at 16:59 on a Friday. The dashboard has a line going up. Nobody knows what it measures. Investors love it.',
		pinStyle: 'icon',
		pinInitials: 'VD',
		pinIcon: 'bolt',
		pinLabel: 'Fri 16:59',
		accent: green,
		mapTheme: 'night'
	},
	{
		title: "The Sofa Doesn't Fit",
		tagIcon: 'heart',
		tagLine: 'Pizza is the only payment',
		briefing:
			"Your friend bought a three-seater for a two-seater door. Again. Bring gloves, a strong back and the calm of someone who has said 'pivot' too many times.",
		pinStyle: 'initials',
		pinInitials: 'JD',
		pinIcon: 'wrench',
		pinLabel: 'Sat 09:00',
		accent: lavender,
		mapTheme: 'day'
	},
	{
		title: 'The Group Chat',
		tagIcon: 'info',
		tagLine: 'Seen by 11. Answered by 2.',
		briefing:
			"Forty-seven messages, three polls and a voice note later, the plan is still 'around 8-ish'. Show up anyway. Someone has to be first. It's you. It's always you.",
		pinStyle: 'icon',
		pinInitials: 'GC',
		pinIcon: 'question',
		pinLabel: '8-ish',
		accent: pink,
		mapTheme: 'night'
	},
	{
		title: 'Your Call Is Important',
		tagIcon: 'clock',
		tagLine: 'Estimated wait: yes',
		briefing:
			'Your call is important to them. It has been important for 52 minutes. Hold the line, hum along to the music and do not, under any circumstances, press zero.',
		pinStyle: 'icon',
		pinInitials: 'YC',
		pinIcon: 'coffee',
		pinLabel: 'Minute 52',
		accent: green,
		mapTheme: 'day'
	},
	{
		title: 'Table for Two',
		tagIcon: 'heart',
		tagLine: 'Wear the good shirt',
		briefing:
			'Phone face down. No talking about the ex. No splitting dessert unevenly. Tonight you are a person who has their life together. Hold the act for two hours.',
		pinStyle: 'icon',
		pinInitials: 'T2',
		pinIcon: 'heart',
		pinLabel: 'Fri 19:30',
		accent: pink,
		mapTheme: 'night'
	},
	{
		title: 'Leg Day',
		tagIcon: 'clock',
		tagLine: 'Skipped three weeks. The stairs know.',
		briefing:
			"Your trainer says it's all mindset. Your knees disagree. Squat until you see the light, then take a mirror selfie so it legally counts.",
		pinStyle: 'icon',
		pinInitials: 'LD',
		pinIcon: 'bolt',
		pinLabel: 'Mon 06:30',
		accent: green,
		mapTheme: 'day'
	},
	{
		title: 'Pass the Potatoes',
		tagIcon: 'info',
		tagLine: 'Uncle Gary has a new crypto',
		briefing:
			'Survive three courses, two cousins and one uncle explaining why this coin is different. Smile, pass the potatoes, and never ask how his last investment went.',
		pinStyle: 'initials',
		pinInitials: 'MA',
		pinIcon: 'heart',
		pinLabel: 'Sun 17:00',
		accent: lavender,
		mapTheme: 'night'
	},
	{
		title: 'House Rules',
		tagIcon: 'info',
		tagLine: 'Snacks or stay home',
		briefing:
			'Board games, snacks and grudges older than the board. Someone will flip the table. Someone will invent a rule mid-game. Bring dice, a calculator and a lawyer.',
		pinStyle: 'icon',
		pinInitials: 'HR',
		pinIcon: 'question',
		pinLabel: 'Thu 20:00',
		accent: pink,
		mapTheme: 'night'
	},
	{
		title: 'Digital Detox',
		tagIcon: 'cash',
		tagLine: '€900. Phones in the basket. Mostly.',
		briefing:
			"Three days in a cabin with no signal and a man called River who sells crystals. Find yourself. Then post about finding yourself the second you're back in range.",
		pinStyle: 'icon',
		pinInitials: 'DD',
		pinIcon: 'heart',
		pinLabel: 'No signal',
		accent: green,
		mapTheme: 'day'
	}
];

export function randomPreset(random: () => number = Math.random): PresetMission {
	return presetMissions[Math.floor(random() * presetMissions.length)];
}
