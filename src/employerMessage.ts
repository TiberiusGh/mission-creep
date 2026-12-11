import { linkedInProfileUrl } from './config';

const cardStyle = 'background: #171A23; padding: 4px 12px; font-family: sans-serif;';

const missionCard = [
	{
		text: 'MISSION: CONNECT WITH TIBERIUS',
		style: `${cardStyle} border-top: 3px solid #F078A8; color: #FFFFFF; font-size: 18px; font-weight: 700;`
	},
	{
		text: '♥ Your network will appreciate this',
		style: `${cardStyle} color: #F078A8; font-size: 12px; font-weight: 600;`
	},
	{
		text: 'You opened the console, so this mission is yours. Tiberius built Mission Creep, from the first sketch to the Cloudflare Worker.',
		style: `${cardStyle} color: #E8EAF0; font-size: 12px;`
	}
];

export function logMessageForEmployers() {
	const text = missionCard.map((line) => `%c${line.text}`).join('\n');
	const styles = missionCard.map((line) => line.style);
	console.log(text, ...styles);
	console.log(`Accept the mission and connect on LinkedIn: ${linkedInProfileUrl}`);
}
