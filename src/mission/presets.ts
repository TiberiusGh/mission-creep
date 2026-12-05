import type { Mission } from './mission';

type PresetMission = Omit<Mission, 'format' | 'place' | 'cheat'>;

const pink = '#F078A8';
const lavender = '#C6A2F0';
const green = '#B8E0B8';

export const presetMissions: PresetMission[] = [
	{
		title: 'Non-Fungible Flat White',
		tagIcon: 'cash',
		tagLine: 'Gas fees not included',
		briefing:
			'Go to the overpriced coffee shop that only takes crypto. Order a flat white. Pay €14 in gas fees. Leave with a receipt proving you once owned a coffee.',
		pinStyle: 'initials',
		pinInitials: 'W3',
		pinIcon: 'coffee',
		pinLabel: 'Opens 08:00',
		accent: lavender,
		mapTheme: 'day'
	},
	{
		title: 'Vibes-Driven Development',
		tagIcon: 'info',
		tagLine: 'No tests. Only vibes.',
		briefing:
			'Go to the co-working space with the kombucha tap. Tell the AI what you want, accept every change, ship at 16:59 on a Friday. Investors love the dashboard.',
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
			"Go to your friend's flat. They bought a three-seater for a two-seater door. Again. Bring gloves, a strong back and the calm of someone who's yelled 'pivot'.",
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
			"Go to the bar the group chat chose after 47 messages and three polls. The plan is still 'around 8-ish'. Be the first one there. It's you. It's always you.",
		pinStyle: 'icon',
		pinInitials: 'GC',
		pinIcon: 'question',
		pinLabel: '8-ish',
		accent: pink,
		mapTheme: 'night'
	},
	{
		title: 'Take a Number',
		tagIcon: 'clock',
		tagLine: 'Estimated wait: yes',
		briefing:
			"Go to the passport office. Take a ticket. You're number 214. They're serving number 12. Bring snacks, a charger and the patience of someone who reads the terms.",
		pinStyle: 'icon',
		pinInitials: 'TN',
		pinIcon: 'coffee',
		pinLabel: 'Ticket 214',
		accent: green,
		mapTheme: 'day'
	},
	{
		title: 'Table for Two',
		tagIcon: 'heart',
		tagLine: 'Wear the good shirt',
		briefing:
			"Go to the restaurant you booked a month ago. Phone face down. No talking about the ex. Tonight you're someone with their life together. Hold it for two hours.",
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
			"Go to the gym you have paid for since January. Your trainer says it's all mindset. Your knees disagree. Squat, then take a mirror selfie so it legally counts.",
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
			"Go to Sunday dinner at your aunt's. Survive three courses, two cousins and one uncle explaining why this coin is different. Never ask about his last investment.",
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
			"Go to game night at Sam's. Someone will flip the table. Someone will invent a rule mid-game. Bring snacks, dice, a calculator and a lawyer.",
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
			"Go to the cabin with no signal and a man called River who sells crystals. Find yourself. Then post about finding yourself the second you're back in range.",
		pinStyle: 'icon',
		pinInitials: 'DD',
		pinIcon: 'heart',
		pinLabel: 'No signal',
		accent: green,
		mapTheme: 'day'
	},
	{
		title: 'Is It Plugged In?',
		tagIcon: 'info',
		tagLine: 'Unpaid IT department since 2009',
		briefing:
			"Go to your parents' house. The internet is 'completely broken'. It's unplugged. Fix it in four seconds, then stay three hours to set up the printer. Again.",
		pinStyle: 'icon',
		pinInitials: 'IT',
		pinIcon: 'wrench',
		pinLabel: 'Sun 14:00',
		accent: green,
		mapTheme: 'day'
	},
	{
		title: 'Range Anxiety',
		tagIcon: 'clock',
		tagLine: 'Estimated range: vibes',
		briefing:
			"Go to the only fast charger in town. A car that finished charging an hour ago is still on it. Its owner is at brunch. You're on 3%. Make a friend.",
		pinStyle: 'icon',
		pinInitials: 'EV',
		pinIcon: 'bolt',
		pinLabel: '3%',
		accent: lavender,
		mapTheme: 'night'
	},
	{
		title: 'Just a Trim',
		tagIcon: 'info',
		tagLine: 'Say it looks great',
		briefing:
			"Go to the hairdresser. Ask for 'just a trim'. They nod and reach for the clippers. Watch the pile on the floor grow. Keep smiling. Say it looks great. Tip.",
		pinStyle: 'initials',
		pinInitials: 'JT',
		pinIcon: 'star',
		pinLabel: 'Sat 10:30',
		accent: pink,
		mapTheme: 'day'
	},
	{
		title: 'Humbled and Honoured',
		tagIcon: 'info',
		tagLine: 'Agree? Thoughts below.',
		briefing:
			"Go to the networking breakfast. Collect eleven business cards. Say 'synergy' twice. Learn nothing. Post that you're humbled and honoured to have been there.",
		pinStyle: 'initials',
		pinInitials: 'HH',
		pinIcon: 'star',
		pinLabel: 'Breakfast 07:30',
		accent: lavender,
		mapTheme: 'day'
	}
];

export function randomPreset(random: () => number = Math.random): PresetMission {
	return presetMissions[Math.floor(random() * presetMissions.length)];
}
