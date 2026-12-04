export type ControllerLayout = 'playstation' | 'xbox' | 'nintendo';
export type FaceButton = 'bottom' | 'right' | 'left' | 'top';
export type ControllerButton =
	| FaceButton
	| 'leftShoulder'
	| 'rightShoulder'
	| 'select'
	| 'moveUp'
	| 'moveDown'
	| 'moveLeft'
	| 'moveRight';

interface ButtonState {
	pressed: boolean;
}

const buttonIndexes: Record<ControllerButton, number> = {
	bottom: 0,
	right: 1,
	left: 2,
	top: 3,
	leftShoulder: 4,
	rightShoulder: 5,
	select: 8,
	moveUp: 12,
	moveDown: 13,
	moveLeft: 14,
	moveRight: 15
};
const controllerButtons = Object.keys(buttonIndexes) as ControllerButton[];
const faceButtons: readonly ControllerButton[] = ['bottom', 'right', 'left', 'top'];
const stickThreshold = 0.6;
const xboxPattern = /xbox|xinput|045e/;
const nintendoPattern = /nintendo|pro controller|joy-con|057e/;

export function controllerLayoutOf(gamepadId: string): ControllerLayout {
	const id = gamepadId.toLowerCase();
	if (xboxPattern.test(id)) return 'xbox';
	if (nintendoPattern.test(id)) return 'nintendo';
	return 'playstation';
}

export function isFaceButton(button: ControllerButton): button is FaceButton {
	return faceButtons.includes(button);
}

export function pressedButtons(
	buttons: readonly ButtonState[],
	axes: readonly number[]
): Set<ControllerButton> {
	const pressed = new Set(
		controllerButtons.filter((button) => buttons[buttonIndexes[button]]?.pressed)
	);
	const stick = stickDirection(axes);
	if (stick !== null) pressed.add(stick);
	return pressed;
}

function stickDirection([
	horizontal = 0,
	vertical = 0
]: readonly number[]): ControllerButton | null {
	if (Math.max(Math.abs(horizontal), Math.abs(vertical)) < stickThreshold) return null;
	if (Math.abs(horizontal) > Math.abs(vertical)) return horizontal < 0 ? 'moveLeft' : 'moveRight';
	return vertical < 0 ? 'moveUp' : 'moveDown';
}

export function newlyPressed(
	before: ReadonlySet<ControllerButton>,
	now: ReadonlySet<ControllerButton>
): ControllerButton[] {
	return [...now].filter((button) => !before.has(button));
}
