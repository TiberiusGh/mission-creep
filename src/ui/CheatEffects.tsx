import type { Cheat } from '../mission/cheats';
import type { CheatEvent } from './useCheats';

interface CheatEffectsProps {
	activeCheat: Cheat | null;
	lastEvent: CheatEvent | null;
}

export function CheatEffects({ activeCheat, lastEvent }: CheatEffectsProps) {
	return (
		<div className="cheat-effects">
			{activeCheat !== null && <ActiveCheat cheat={activeCheat} />}
			{activeCheat === null && lastEvent !== null && (
				<p key={lastEvent.id} className="cheat-toast cheat-toast-fading" role="status">
					<small>Cheat deactivated</small>
					{lastEvent.cheat}
				</p>
			)}
		</div>
	);
}

function ActiveCheat({ cheat }: { cheat: Cheat }) {
	return (
		<>
			<p className="cheat-toast" role="status">
				<small>Cheat activated</small>
				{cheat}
			</p>
			{cheat === 'fbi' && <FbiRaid />}
		</>
	);
}

function FbiRaid() {
	return (
		<>
			<div className="fbi-lights" aria-hidden="true" />
			<div className="fbi-banner">
				<b>The Federal Bureau of Invitations is on its way</b>
				<span>Attendance is mandatory. Resistance is futile.</span>
			</div>
		</>
	);
}
