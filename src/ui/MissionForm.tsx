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
import {
	accentPresets,
	missionLimits,
	type Mission,
	type MissionFormat,
	type PinIcon,
	type TagIcon
} from '../mission/mission';
import { normalisedQuery, suggestPlaces } from '../mission/placeSearch';
import { randomPlaceOtherThan, type Place } from '../mission/places';
import type { IconName } from '../render/icons';
import { ActionBar } from './ActionBar';
import { IconGlyph } from './IconGlyph';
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
}

const editorTabs: { tab: EditorTab; label: string }[] = [
	{ tab: 'card', label: 'Card' },
	{ tab: 'map', label: 'Map' },
	{ tab: 'style', label: 'Style' }
];

const tagIconOptions: { name: TagIcon; label: string }[] = [
	{ name: 'info', label: 'Info' },
	{ name: 'heart', label: 'Heart' },
	{ name: 'cash', label: 'Cash' },
	{ name: 'clock', label: 'Clock' }
];

const pinStyleOptions: { style: Mission['pinStyle']; label: string }[] = [
	{ style: 'initials', label: 'Initials' },
	{ style: 'icon', label: 'Icon' }
];

const pinIconOptions: { name: PinIcon; label: string }[] = [
	{ name: 'question', label: 'Question mark' },
	{ name: 'bolt', label: 'Bolt' },
	{ name: 'heart', label: 'Heart' },
	{ name: 'cart', label: 'Cart' },
	{ name: 'wrench', label: 'Wrench' },
	{ name: 'coffee', label: 'Coffee' },
	{ name: 'star', label: 'Star' }
];

const mapThemeOptions: { theme: Mission['mapTheme']; label: string }[] = [
	{ theme: 'day', label: 'Day' },
	{ theme: 'night', label: 'Night' }
];

const formatOptions: { format: MissionFormat; label: string; ratio: string }[] = [
	{ format: 'story', label: 'Story', ratio: '9:16' },
	{ format: 'post', label: 'Post', ratio: '1:1' },
	{ format: 'wide', label: 'Wide', ratio: '16:9' }
];

const swipeDistance = 24;
const pullDownDistance = 48;
const phoneLayout = '(max-width: 799px)';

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
	onDownload
}: MissionFormProps) {
	const [activeTab, setActiveTab] = useState<EditorTab>('card');
	const formRef = useRef<HTMLFormElement>(null);
	usePullDown(formRef, !pictureExpanded, () => onPictureExpandedChange(true));

	useEditorNavigation({
		onBack: () => onPictureExpandedChange(false),
		onPreviousGroup: () => switchGroup(-1),
		onNextGroup: () => switchGroup(1),
		onTogglePicture: togglePicture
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
		if (!window.matchMedia(phoneLayout).matches) return;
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
				<TextField
					id="mission-title"
					label="Mission title"
					value={mission.title}
					maxLength={missionLimits.title}
					onChange={(title) => onChange({ title })}
				/>
				<div className="field-group">
					<TextField
						id="mission-tag-line"
						label="Tag line"
						value={mission.tagLine}
						maxLength={missionLimits.tagLine}
						onChange={(tagLine) => onChange({ tagLine })}
					/>
					{mission.tagLine.trim() !== '' && (
						<div className={revealClass(animateReveals)}>
							<IconChoices
								legend="Tag line icon"
								options={tagIconOptions}
								selected={mission.tagIcon}
								onSelect={(tagIcon) => onChange({ tagIcon })}
							/>
						</div>
					)}
				</div>
				<div className="field">
					<label className="field-label" htmlFor="mission-briefing">
						Briefing
					</label>
					<textarea
						id="mission-briefing"
						className="text-area"
						rows={4}
						value={mission.briefing}
						maxLength={missionLimits.briefing}
						onChange={(event) => onChange({ briefing: event.target.value })}
					/>
					<CharacterCount used={mission.briefing.length} limit={missionLimits.briefing} />
				</div>
				<PortraitField
					portraitUrl={portraitUrl}
					pinStyle={mission.pinStyle}
					onChosen={onPortraitChosen}
					onRemoved={onPortraitRemoved}
				/>
			</FormPanel>

			<FormPanel tab="map" activeTab={activeTab}>
				<fieldset className="field">
					<legend className="field-label">Place</legend>
					<div className="field-group">
						<div className="two-columns">
							<button
								type="button"
								className="option-button"
								aria-pressed={mission.place === null}
								onClick={() => onChange({ place: null })}
							>
								Drawn map
							</button>
							<button
								type="button"
								className="option-button"
								onClick={() => onChange({ place: randomPlaceOtherThan(mission.place) })}
							>
								Random place
							</button>
						</div>
						<AddressSearch near={mission.place} onFound={(place) => onChange({ place })} />
						{mission.place !== null && <p className="note">Showing {mission.place.name}</p>}
					</div>
				</fieldset>
				<fieldset className="field">
					<legend className="field-label">The pin shows</legend>
					<div className="field-group">
						<div className="two-columns">
							{pinStyleOptions.map((option) => (
								<button
									key={option.style}
									type="button"
									className="option-button"
									aria-pressed={option.style === mission.pinStyle}
									onClick={() => onChange({ pinStyle: option.style })}
								>
									{option.label}
								</button>
							))}
						</div>
						<div className={revealClass(animateReveals)} key={mission.pinStyle}>
							{mission.pinStyle === 'initials' ? (
								<div className="field">
									<input
										id="mission-pin-initials"
										className="text-input"
										type="text"
										autoComplete="off"
										aria-label="Pin initials (one or two characters)"
										value={mission.pinInitials}
										maxLength={missionLimits.pinInitials}
										onChange={(event) =>
											onChange({ pinInitials: event.target.value.toUpperCase() })
										}
									/>
									<CharacterCount
										used={mission.pinInitials.length}
										limit={missionLimits.pinInitials}
									/>
								</div>
							) : (
								<IconChoices
									legend="Pin icon"
									options={pinIconOptions}
									selected={mission.pinIcon}
									onSelect={(pinIcon) => onChange({ pinIcon })}
								/>
							)}
						</div>
					</div>
				</fieldset>
				<TextField
					id="mission-pin-label"
					label="Under the pin"
					value={mission.pinLabel}
					maxLength={missionLimits.pinLabel}
					onChange={(pinLabel) => onChange({ pinLabel })}
				/>
			</FormPanel>

			<FormPanel tab="style" activeTab={activeTab}>
				<fieldset className="field">
					<legend className="field-label">Mission colour</legend>
					<div className="colour-swatches">
						{accentPresets.map((preset) => (
							<button
								key={preset.hex}
								type="button"
								className="colour-swatch"
								aria-label={preset.name}
								title={preset.name}
								aria-pressed={preset.hex === mission.accent}
								style={{ background: preset.hex }}
								onClick={() => onChange({ accent: preset.hex })}
							/>
						))}
					</div>
				</fieldset>
				<fieldset className="field">
					<legend className="field-label">Time of day</legend>
					<div className="two-columns">
						{mapThemeOptions.map((option) => (
							<button
								key={option.theme}
								type="button"
								className="option-button"
								aria-pressed={option.theme === mission.mapTheme}
								onClick={() => onChange({ mapTheme: option.theme })}
							>
								{option.label}
							</button>
						))}
					</div>
				</fieldset>
				<fieldset className="field">
					<legend className="field-label">Format</legend>
					<div className="three-columns">
						{formatOptions.map((option) => (
							<button
								key={option.format}
								type="button"
								className="format-button"
								aria-pressed={option.format === mission.format}
								onClick={() => onChange({ format: option.format })}
							>
								{option.label}
								<small>{option.ratio}</small>
							</button>
						))}
					</div>
				</fieldset>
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
	if (!window.matchMedia(phoneLayout).matches) return false;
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

interface TextFieldProps {
	id: string;
	label: string;
	value: string;
	maxLength: number;
	onChange: (value: string) => void;
}

function TextField({ id, label, value, maxLength, onChange }: TextFieldProps) {
	return (
		<div className="field">
			<label className="field-label" htmlFor={id}>
				{label}
			</label>
			<input
				id={id}
				className="text-input"
				type="text"
				autoComplete="off"
				value={value}
				maxLength={maxLength}
				onChange={(event) => onChange(event.target.value)}
			/>
			<CharacterCount used={value.length} limit={maxLength} />
		</div>
	);
}

function CharacterCount({ used, limit }: { used: number; limit: number }) {
	return (
		<div className="character-count">
			{used} / {limit}
		</div>
	);
}

interface PortraitFieldProps {
	portraitUrl: string | null;
	pinStyle: Mission['pinStyle'];
	onChosen: (file: File) => void;
	onRemoved: () => void;
}

function PortraitField({ portraitUrl, pinStyle, onChosen, onRemoved }: PortraitFieldProps) {
	return (
		<div className="field">
			<span className="field-label">Portrait</span>
			<div className="photo-row">
				{portraitUrl !== null && <img className="photo-thumbnail" src={portraitUrl} alt="" />}
				<label className="file-button">
					{portraitUrl === null ? 'Choose photo' : 'Change photo'}
					<input
						className="visually-hidden"
						type="file"
						accept="image/*"
						onChange={(event) => {
							const file = event.target.files?.[0];
							event.target.value = '';
							if (file !== undefined) onChosen(file);
						}}
					/>
				</label>
				{portraitUrl === null ? (
					<span className="note">{portraitNote(pinStyle)}</span>
				) : (
					<button type="button" className="link-button" onClick={onRemoved}>
						Remove
					</button>
				)}
			</div>
		</div>
	);
}

interface IconChoicesProps<Name extends IconName> {
	legend: string;
	options: { name: Name; label: string }[];
	selected: Name;
	onSelect: (name: Name) => void;
}

function IconChoices<Name extends IconName>({
	legend,
	options,
	selected,
	onSelect
}: IconChoicesProps<Name>) {
	return (
		<fieldset className="field">
			<legend className="visually-hidden">{legend}</legend>
			<div className="icon-choices">
				{options.map((option) => (
					<button
						key={option.name}
						type="button"
						className="icon-choice"
						aria-label={option.label}
						title={option.label}
						aria-pressed={option.name === selected}
						onClick={() => onSelect(option.name)}
					>
						<IconGlyph name={option.name} />
					</button>
				))}
			</div>
		</fieldset>
	);
}

function portraitNote(pinStyle: Mission['pinStyle']): string {
	if (pinStyle === 'icon') return 'No photo: the pin icon is used';
	return 'No photo: the initials are used';
}

function revealClass(animate: boolean): string | undefined {
	if (!animate) return undefined;
	return 'reveal';
}

interface Lookup {
	query: string;
	state: 'loading' | 'done' | 'failed';
	places: Place[];
}

const minimumQueryLength = 3;
const typingPause = 300;

function AddressSearch({ near, onFound }: { near: Place | null; onFound: (place: Place) => void }) {
	const [query, setQuery] = useState('');
	const [pickedQuery, setPickedQuery] = useState('');
	const [lookup, setLookup] = useState<Lookup | null>(null);
	const wantedQuery = normalisedQuery(query);
	const isPicked = wantedQuery === pickedQuery;
	const wantsSuggestions = wantedQuery.length >= minimumQueryLength && !isPicked;

	useEffect(() => {
		if (!wantsSuggestions) return;
		const controller = new AbortController();
		const timer = setTimeout(() => {
			setLookup({ query: wantedQuery, state: 'loading', places: [] });
			suggestPlaces(wantedQuery, near, controller.signal)
				.then((places) => setLookup({ query: wantedQuery, state: 'done', places }))
				.catch(() => {
					if (controller.signal.aborted) return;
					setLookup({ query: wantedQuery, state: 'failed', places: [] });
				});
		}, typingPause);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [wantedQuery, wantsSuggestions, near]);

	const current = lookup !== null && lookup.query === wantedQuery && !isPicked ? lookup : null;

	function pick(place: Place) {
		onFound(place);
		setQuery(place.name);
		setPickedQuery(normalisedQuery(place.name));
	}

	async function pickFirst() {
		if (wantedQuery === '' || isPicked) return;
		if (current !== null && current.places.length > 0) {
			pick(current.places[0]);
			return;
		}
		setLookup({ query: wantedQuery, state: 'loading', places: [] });
		try {
			const places = await suggestPlaces(wantedQuery, near, new AbortController().signal);
			if (places.length > 0) {
				pick(places[0]);
				return;
			}
			setLookup({ query: wantedQuery, state: 'done', places });
		} catch {
			setLookup({ query: wantedQuery, state: 'failed', places: [] });
		}
	}

	const message = lookupMessage(current, query.trim());

	return (
		<div className="field-group">
			<div className="search-row">
				<input
					id="place-search"
					name="place-search"
					className="text-input"
					type="search"
					autoComplete="off"
					aria-label="Search for a place"
					placeholder="Search for a place"
					value={query}
					maxLength={120}
					onChange={(event) => setQuery(event.target.value)}
					onKeyDown={(event) => {
						if (event.key !== 'Enter') return;
						event.preventDefault();
						pickFirst();
					}}
				/>
				<button
					type="button"
					className="option-button search-button"
					disabled={current?.state === 'loading'}
					onClick={pickFirst}
				>
					{current?.state === 'loading' ? 'Finding…' : 'Find'}
				</button>
			</div>
			{current !== null && current.state === 'done' && current.places.length > 0 && (
				<ul className="suggestions" aria-label="Suggested places">
					{current.places.map((place) => (
						<li key={place.name}>
							<button type="button" className="suggestion" onClick={() => pick(place)}>
								{place.name}
							</button>
						</li>
					))}
				</ul>
			)}
			{message !== null && (
				<p className="note" role="status">
					{message}
				</p>
			)}
		</div>
	);
}

function lookupMessage(lookup: Lookup | null, typed: string): string | null {
	if (lookup === null) return null;
	if (lookup.state === 'done' && lookup.places.length === 0) {
		return `No place found for “${typed}”. Try adding a city or a country.`;
	}
	if (lookup.state === 'failed') {
		return "Couldn't reach the place search. Check your connection and try again.";
	}
	return null;
}
