import { useEffect, useEffectEvent } from 'react';
import { nextFocusIndex, type Direction, type NavigableItem } from '../lib/focusNavigation';
import type { ControllerButton } from '../lib/gamepad';
import { useGamepad } from './useGamepad';

interface EditorNavigation {
	onBack: () => void;
	onPreviousGroup: () => void;
	onNextGroup: () => void;
	onTogglePicture: () => void;
	onOpenCheatField: () => void;
}

const focusableSelector =
	'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), a[href]';

export function useEditorNavigation({
	onBack,
	onPreviousGroup,
	onNextGroup,
	onTogglePicture,
	onOpenCheatField
}: EditorNavigation) {
	const back = useEffectEvent(onBack);

	useGamepad((button) => {
		showControllerFocus();
		const actions: Partial<Record<ControllerButton, () => void>> = {
			moveUp: () => moveFocus('up'),
			moveDown: () => moveFocus('down'),
			moveLeft: () => moveFocus('left'),
			moveRight: () => moveFocus('right'),
			bottom: pressFocused,
			right: () => goBack(onBack),
			top: onTogglePicture,
			leftShoulder: onPreviousGroup,
			rightShoulder: onNextGroup,
			select: onOpenCheatField
		};
		actions[button]?.();
	});

	useEffect(() => {
		const backOnEscape = (event: KeyboardEvent) => {
			if (event.key === 'Escape' && openDialog() === null) back();
		};
		window.addEventListener('keydown', backOnEscape);
		window.addEventListener('pointerdown', hideControllerFocus);
		return () => {
			window.removeEventListener('keydown', backOnEscape);
			window.removeEventListener('pointerdown', hideControllerFocus);
		};
	}, []);
}

function moveFocus(direction: Direction) {
	const elements = navigableElements();
	const current = elements.findIndex((element) => element === document.activeElement);
	if (current === -1) {
		elements[0]?.focus();
		return;
	}
	const next = nextFocusIndex(elements.map(navigableItem), current, direction);
	if (next !== null) elements[next].focus();
}

function pressFocused() {
	const focused = document.activeElement;
	if (focused instanceof HTMLElement && focused !== document.body) {
		focused.click();
		return;
	}
	navigableElements()[0]?.focus();
}

function goBack(onBack: () => void) {
	const dialog = openDialog();
	if (dialog === null) {
		onBack();
		return;
	}
	dialog.close();
}

function navigableElements(): HTMLElement[] {
	const scope = openDialog() ?? document.body;
	return [...scope.querySelectorAll<HTMLElement>(focusableSelector)].filter(
		(element) => measuredElement(element).getClientRects().length > 0
	);
}

function navigableItem(element: HTMLElement): NavigableItem {
	const measured = measuredElement(element);
	const box = measured.getBoundingClientRect();
	return {
		top: box.top,
		bottom: box.bottom,
		centreX: box.left + box.width / 2,
		container: measured.parentElement
	};
}

function measuredElement(element: HTMLElement): HTMLElement {
	return element.closest('label') ?? element;
}

function openDialog(): HTMLDialogElement | null {
	return document.querySelector('dialog[open]');
}

function showControllerFocus() {
	document.documentElement.dataset.input = 'controller';
}

function hideControllerFocus() {
	delete document.documentElement.dataset.input;
}
