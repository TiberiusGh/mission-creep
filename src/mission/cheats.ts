export const cheats = ['payday', 'fbi'] as const;
export type Cheat = (typeof cheats)[number];

export const longestCheatName = Math.max(...cheats.map((cheat) => cheat.length));

export function isCheat(value: unknown): value is Cheat {
	return cheats.some((cheat) => cheat === value);
}

export function cheatNamed(text: string): Cheat | null {
	const name = text.trim().toLowerCase();
	return isCheat(name) ? name : null;
}

export function cheatAtEndOf(typed: string): Cheat | null {
	const letters = typed.toLowerCase();
	return cheats.find((cheat) => letters.endsWith(cheat)) ?? null;
}

export function toggledCheat(active: Cheat | null, entered: Cheat): Cheat | null {
	return entered === active ? null : entered;
}
