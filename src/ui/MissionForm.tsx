import {
	useEffect,
	useEffectEvent,
	useRef,
	useState,
	type KeyboardEvent,
	type ReactNode,
	type RefObject
} from 'react';
import { flushSync } from 'react-dom';
import type { Mission } from '../mission/mission';
import { ActionBar } from './ActionBar';
import { CardTab } from './CardTab';
import { MapTab } from './MapTab';
import { isPhoneLayout } from './phoneLayout';
import { StyleTab } from './StyleTab';
import { useEditorNavigation } from './useEditorNavigation';

type EditorTab = 'card' | 'map' | 'style';

interface MissionFormProps {
	mission: Mission;
	animateReveals: boolean;
	portraitUrl: string | null;
	invitePhoto: Uint8Array | null;
	pictureExpanded: boolean;
	onPictureExpandedChange: (expanded: boolean) => void;
	onChange: (changes: Partial<Mission>) => void;
	onPortraitChosen: (file: File) => void;
	onPortraitRemoved: () => void;
	canShare: boolean;
	onShare: () => void;
	onDownload: () => void;
	onOpenCheatField: () => void;
}

const editorTabs: { tab: EditorTab; label: string }[] = [
	{ tab: 'card', label: 'Card' },
	{ tab: 'map', label: 'Map' },
	{ tab: 'style', label: 'Style' }
];

const swipeDistance = 24;
const pullDownDistance = 48;

export function MissionForm({
	mission,
	animateReveals,
	portraitUrl,
	invitePhoto,
	pictureExpanded,
	onPictureExpandedChange,
	onChange,
	onPortraitChosen,
	onPortraitRemoved,
	canShare,
	onShare,
	onDownload,
	onOpenCheatField
}: MissionFormProps) {
	const [activeTab, setActiveTab] = useState<EditorTab>('card');
	const formRef = useRef<HTMLFormElement>(null);
	usePullDown(formRef, !pictureExpanded, () => onPictureExpandedChange(true));

	useEditorNavigation({
		onBack: () => onPictureExpandedChange(false),
		onPreviousGroup: () => switchGroup(-1),
		onNextGroup: () => switchGroup(1),
		onTogglePicture: togglePicture,
		onOpenCheatField
	});

	function openTab(tab: EditorTab) {
		setActiveTab(tab);
		onPictureExpandedChange(false);
	}

	function switchGroup(step: number) {
		const tab = neighbourTab(activeTab, step);
		flushSync(() => openTab(tab));
		firstFieldOf(tab)?.focus();
	}

	function togglePicture() {
		if (!isPhoneLayout()) return;
		onPictureExpandedChange(!pictureExpanded);
	}

	function moveBetweenTabs(event: KeyboardEvent<HTMLDivElement>) {
		const tab = tabForKey(event.key, activeTab);
		if (tab === null) return;
		event.preventDefault();
		openTab(tab);
		document.getElementById(`form-tab-${tab}`)?.focus();
	}

	return (
		<form
			ref={formRef}
			className={pictureExpanded ? 'mission-form is-picture-expanded' : 'mission-form'}
			onSubmit={(event) => event.preventDefault()}
		>
			<div className="form-intro">
				<h1 className="form-heading">Create a mission</h1>
				<p className="form-subheading">Turn anything into a mission and share it.</p>
			</div>

			<div className="sheet-head">
				<SheetHandle expanded={pictureExpanded} onExpandedChange={onPictureExpandedChange} />
				<div
					role="tablist"
					aria-label="Edit the mission"
					className="form-tabs"
					onKeyDown={moveBetweenTabs}
				>
					{editorTabs.map(({ tab, label }) => (
						<button
							key={tab}
							id={`form-tab-${tab}`}
							type="button"
							role="tab"
							className="form-tab"
							aria-selected={tab === activeTab}
							aria-controls={`form-panel-${tab}`}
							tabIndex={tab === activeTab ? 0 : -1}
							onClick={() => openTab(tab)}
						>
							{label}
						</button>
					))}
				</div>
			</div>

			<FormPanel tab="card" activeTab={activeTab}>
				<CardTab
					mission={mission}
					animateReveals={animateReveals}
					portraitUrl={portraitUrl}
					onChange={onChange}
					onPortraitChosen={onPortraitChosen}
					onPortraitRemoved={onPortraitRemoved}
				/>
			</FormPanel>

			<FormPanel tab="map" activeTab={activeTab}>
				<MapTab mission={mission} animateReveals={animateReveals} onChange={onChange} />
			</FormPanel>

			<FormPanel tab="style" activeTab={activeTab}>
				<StyleTab mission={mission} onChange={onChange} />
			</FormPanel>

			<ActionBar
				mission={mission}
				photo={invitePhoto}
				canShare={canShare}
				onShare={onShare}
				onDownload={onDownload}
				onNeedPlace={() => openTab('map')}
			/>
		</form>
	);
}

function neighbourTab(current: EditorTab, step: number): EditorTab {
	const index = editorTabs.findIndex(({ tab }) => tab === current);
	return editorTabs[(index + step + editorTabs.length) % editorTabs.length].tab;
}

function tabForKey(key: string, current: EditorTab): EditorTab | null {
	if (key === 'ArrowRight') return neighbourTab(current, 1);
	if (key === 'ArrowLeft') return neighbourTab(current, -1);
	if (key === 'Home') return editorTabs[0].tab;
	if (key === 'End') return editorTabs[editorTabs.length - 1].tab;
	return null;
}

function firstFieldOf(tab: EditorTab): HTMLElement | null {
	const panel = document.getElementById(`form-panel-${tab}`);
	return panel?.querySelector<HTMLElement>('input, textarea, button') ?? null;
}

function usePullDown(
	panelRef: RefObject<HTMLElement | null>,
	active: boolean,
	onPullDown: () => void
) {
	const pulledDown = useEffectEvent(onPullDown);

	useEffect(() => {
		const panel = panelRef.current;
		if (panel === null || !active) return;
		let startY: number | null = null;
		const onTouchStart = (event: TouchEvent) => {
			startY = canPullDown() ? event.touches[0].clientY : null;
		};
		const onTouchMove = (event: TouchEvent) => {
			if (startY === null) return;
			if (event.touches[0].clientY - startY < pullDownDistance) return;
			startY = null;
			pulledDown();
		};
		panel.addEventListener('touchstart', onTouchStart, { passive: true });
		panel.addEventListener('touchmove', onTouchMove, { passive: true });
		return () => {
			panel.removeEventListener('touchstart', onTouchStart);
			panel.removeEventListener('touchmove', onTouchMove);
		};
	}, [panelRef, active]);
}

function canPullDown(): boolean {
	if (!isPhoneLayout()) return false;
	if (window.scrollY > 0) return false;
	return !isTypingInAField();
}

function isTypingInAField(): boolean {
	const focused = document.activeElement;
	return focused instanceof HTMLInputElement || focused instanceof HTMLTextAreaElement;
}

interface FormPanelProps {
	tab: EditorTab;
	activeTab: EditorTab;
	children: ReactNode;
}

function FormPanel({ tab, activeTab, children }: FormPanelProps) {
	return (
		<section
			id={`form-panel-${tab}`}
			role="tabpanel"
			aria-labelledby={`form-tab-${tab}`}
			className={tab === activeTab ? 'form-panel is-active' : 'form-panel'}
		>
			{children}
		</section>
	);
}

interface SheetHandleProps {
	expanded: boolean;
	onExpandedChange: (expanded: boolean) => void;
}

function SheetHandle({ expanded, onExpandedChange }: SheetHandleProps) {
	const swipeStart = useRef<number | null>(null);
	const swiped = useRef(false);

	return (
		<button
			type="button"
			className="sheet-handle"
			aria-label={expanded ? 'Back to editing' : 'Show the whole picture'}
			aria-expanded={expanded}
			onPointerDown={(event) => {
				swipeStart.current = event.clientY;
				swiped.current = false;
				event.currentTarget.setPointerCapture(event.pointerId);
			}}
			onPointerUp={(event) => {
				const distance = event.clientY - (swipeStart.current ?? event.clientY);
				if (Math.abs(distance) < swipeDistance) return;
				swiped.current = true;
				onExpandedChange(distance > 0);
			}}
			onClick={() => {
				if (!swiped.current) onExpandedChange(!expanded);
			}}
		>
			<span className="sheet-handle-bar" />
		</button>
	);
}
