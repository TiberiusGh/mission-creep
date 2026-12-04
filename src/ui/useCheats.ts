import { useEffect, useEffectEvent, useState } from 'react';
import { cheatAtEndOf, longestCheatName, toggledCheat, type Cheat } from '../mission/cheats';

export interface CheatEvent {
	cheat: Cheat;
	active: boolean;
	id: number;
}

export function useCheats(active: Cheat | null, setActive: (cheat: Cheat | null) => void) {
	const [lastEvent, setLastEvent] = useState<CheatEvent | null>(null);

	function enterCheat(cheat: Cheat) {
		const next = toggledCheat(active, cheat);
		setActive(next);
		setLastEvent({ cheat, active: next !== null, id: (lastEvent?.id ?? 0) + 1 });
	}

	useTypedCheats(enterCheat);
	return { lastEvent, enterCheat };
}

function useTypedCheats(onCheat: (cheat: Cheat) => void) {
	const enter = useEffectEvent(onCheat);

	useEffect(() => {
		let typed = '';
		function readKey(event: KeyboardEvent) {
			if (!isLetterTypedOnThePage(event)) return;
			typed = (typed + event.key).slice(-longestCheatName);
			const cheat = cheatAtEndOf(typed);
			if (cheat === null) return;
			typed = '';
			enter(cheat);
		}
		window.addEventListener('keydown', readKey);
		return () => window.removeEventListener('keydown', readKey);
	}, []);
}

function isLetterTypedOnThePage(event: KeyboardEvent): boolean {
	if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return false;
	const target = event.target;
	if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return false;
	return !(target instanceof HTMLElement && target.isContentEditable);
}
