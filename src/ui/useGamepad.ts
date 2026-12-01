import { useEffect, useEffectEvent, useState } from 'react';
import {
	controllerLayoutOf,
	newlyPressed,
	pressedButtons,
	type ControllerButton,
	type ControllerLayout
} from '../lib/gamepad';

export function useGamepad(onPress: (button: ControllerButton) => void): ControllerLayout {
	const [layout, setLayout] = useState<ControllerLayout>('playstation');
	const press = useEffectEvent(onPress);

	useEffect(() => {
		let frame: number | null = null;
		let held = new Set<ControllerButton>();

		function poll() {
			const gamepad = connectedGamepad();
			if (gamepad === null) {
				setLayout('playstation');
				frame = null;
				return;
			}
			setLayout(controllerLayoutOf(gamepad.id));
			const pressed = pressedButtons(gamepad.buttons, gamepad.axes);
			for (const button of newlyPressed(held, pressed)) press(button);
			held = pressed;
			frame = requestAnimationFrame(poll);
		}

		function startPolling() {
			if (frame === null) frame = requestAnimationFrame(poll);
		}

		window.addEventListener('gamepadconnected', startPolling);
		startPolling();
		return () => {
			window.removeEventListener('gamepadconnected', startPolling);
			if (frame !== null) cancelAnimationFrame(frame);
		};
	}, []);

	return layout;
}

function connectedGamepad(): Gamepad | null {
	return (
		navigator
			.getGamepads()
			.find((gamepad): gamepad is Gamepad => gamepad !== null && gamepad.connected) ?? null
	);
}
