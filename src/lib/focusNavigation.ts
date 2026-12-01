export type Direction = 'up' | 'down' | 'left' | 'right';

export interface NavigableItem {
	top: number;
	bottom: number;
	centreX: number;
	container: unknown;
}

export function nextFocusIndex(
	items: readonly NavigableItem[],
	from: number,
	direction: Direction
): number | null {
	if (direction === 'left') return isSameRow(items, from, from - 1) ? from - 1 : null;
	if (direction === 'right') return isSameRow(items, from, from + 1) ? from + 1 : null;
	const [rowStart, rowEnd] = rowAround(items, from);
	const neighbour = direction === 'down' ? rowEnd + 1 : rowStart - 1;
	if (neighbour < 0 || neighbour >= items.length) return null;
	const [targetStart, targetEnd] = rowAround(items, neighbour);
	return closestHorizontally(items, targetStart, targetEnd, items[from].centreX);
}

function isSameRow(items: readonly NavigableItem[], first: number, second: number): boolean {
	const one = items[first];
	const other = items[second];
	if (one === undefined || other === undefined) return false;
	if (one.container !== other.container) return false;
	return one.top < other.bottom && other.top < one.bottom;
}

function rowAround(items: readonly NavigableItem[], index: number): [number, number] {
	let start = index;
	while (isSameRow(items, index, start - 1)) start -= 1;
	let end = index;
	while (isSameRow(items, index, end + 1)) end += 1;
	return [start, end];
}

function closestHorizontally(
	items: readonly NavigableItem[],
	start: number,
	end: number,
	centreX: number
): number {
	let closest = start;
	for (let index = start + 1; index <= end; index++) {
		const distance = Math.abs(items[index].centreX - centreX);
		if (distance < Math.abs(items[closest].centreX - centreX)) closest = index;
	}
	return closest;
}
