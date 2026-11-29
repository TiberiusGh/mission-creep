export type MeasureWidth = (text: string) => number;

const ellipsis = '…';

export function wrapText(
	text: string,
	maxWidth: number,
	measureWidth: MeasureWidth,
	maxLines: number
): string[] {
	const words = text.split(/\s+/).filter((word) => word !== '');
	const lines = linesFromWords(words, maxWidth, measureWidth);
	if (lines.length <= maxLines) return lines;
	const keptLines = lines.slice(0, maxLines);
	const lastLine = withEllipsis(keptLines[maxLines - 1], maxWidth, measureWidth);
	return [...keptLines.slice(0, -1), lastLine];
}

function linesFromWords(words: string[], maxWidth: number, measureWidth: MeasureWidth): string[] {
	const lines: string[] = [];
	let currentLine = '';
	for (const word of words) {
		const candidate = currentLine === '' ? word : `${currentLine} ${word}`;
		if (measureWidth(candidate) <= maxWidth) {
			currentLine = candidate;
			continue;
		}
		if (currentLine !== '') lines.push(currentLine);
		const wordPieces = piecesThatFit(word, maxWidth, measureWidth);
		lines.push(...wordPieces.slice(0, -1));
		currentLine = wordPieces[wordPieces.length - 1];
	}
	if (currentLine !== '') lines.push(currentLine);
	return lines;
}

function piecesThatFit(word: string, maxWidth: number, measureWidth: MeasureWidth): string[] {
	const pieces: string[] = [];
	let currentPiece = '';
	for (const character of word) {
		const candidate = currentPiece + character;
		if (measureWidth(candidate) > maxWidth && currentPiece !== '') {
			pieces.push(currentPiece);
			currentPiece = character;
			continue;
		}
		currentPiece = candidate;
	}
	pieces.push(currentPiece);
	return pieces;
}

function withEllipsis(line: string, maxWidth: number, measureWidth: MeasureWidth): string {
	let shortened = line;
	while (shortened !== '' && measureWidth(shortened + ellipsis) > maxWidth) {
		shortened = shortened.slice(0, -1);
	}
	return shortened.trimEnd() + ellipsis;
}
