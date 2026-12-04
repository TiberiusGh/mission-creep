import type { CheatEvent } from './useCheats';

export function CheatEffects({ lastEvent }: { lastEvent: CheatEvent | null }) {
	if (lastEvent === null) return null;
	return (
		<div key={lastEvent.id} className="cheat-effects">
			<p className="cheat-toast" role="status">
				<small>{lastEvent.active ? 'Cheat activated' : 'Cheat deactivated'}</small>
				{lastEvent.cheat}
			</p>
			{lastEvent.active && lastEvent.cheat === 'fbi' && <FbiRaid />}
		</div>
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
