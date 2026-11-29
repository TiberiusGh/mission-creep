const darkText = '#14110F';
const lightText = '#FFFFFF';
const luminanceThreshold = 0.18;

export function textColorOnAccent(accentHex: string): string {
	if (relativeLuminance(accentHex) > luminanceThreshold) return darkText;
	return lightText;
}

function relativeLuminance(hex: string): number {
	const digits = hex.replace('#', '');
	const red = linearChannel(digits.slice(0, 2));
	const green = linearChannel(digits.slice(2, 4));
	const blue = linearChannel(digits.slice(4, 6));
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function linearChannel(hexPair: string): number {
	const value = parseInt(hexPair, 16) / 255;
	if (value <= 0.03928) return value / 12.92;
	return Math.pow((value + 0.055) / 1.055, 2.4);
}
