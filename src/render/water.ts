const waterBlueOverRed = 50;

export function isWaterColour(red: number, blue: number): boolean {
	return blue - red >= waterBlueOverRed;
}
