export type ControllerLayout = 'playstation' | 'xbox' | 'nintendo';
export type FaceButton = 'bottom' | 'right' | 'left' | 'top';

interface ButtonState {
	pressed: boolean;
}

const faceButtonIndexes: Record<FaceButton, number> = { bottom: 0, right: 1, left: 2, top: 3 };
const faceButtons = Object.keys(faceButtonIndexes) as FaceButton[];
const xboxPattern = /xbox|xinput|045e/;
const nintendoPattern = /nintendo|pro controller|joy-con|057e/;

export function controllerLayoutOf(gamepadId: string): ControllerLayout {
	const id = gamepadId.toLowerCase();
	if (xboxPattern.test(id)) return 'xbox';
	if (nintendoPattern.test(id)) return 'nintendo';
	return 'playstation';
}

export function pressedFaceButtons(buttons: readonly ButtonState[]): Set<FaceButton> {
	return new Set(faceButtons.filter((button) => buttons[faceButtonIndexes[button]]?.pressed));
}

export function newlyPressed(
	before: ReadonlySet<FaceButton>,
	now: ReadonlySet<FaceButton>
): FaceButton[] {
	return [...now].filter((button) => !before.has(button));
}
