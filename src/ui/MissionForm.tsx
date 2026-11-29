import { useState } from 'react';
import {
	accentPresets,
	missionLimits,
	type Mission,
	type MissionFormat,
	type PinIcon,
	type TagIcon
} from '../mission/mission';
import { findPlace } from '../mission/placeSearch';
import { randomPlaceOtherThan, type Place } from '../mission/places';
import { iconPaths, type IconName } from '../render/icons';

type EditableMission = Pick<
	Mission,
	| 'title'
	| 'tagIcon'
	| 'tagLine'
	| 'briefing'
	| 'pinStyle'
	| 'pinInitials'
	| 'pinIcon'
	| 'pinLabel'
	| 'format'
	| 'accent'
	| 'place'
>;

interface MissionFormProps {
	mission: EditableMission;
	animateReveals: boolean;
	hasPortrait: boolean;
	onChange: (changes: Partial<EditableMission>) => void;
	onPortraitChosen: (file: File) => void;
	canShare: boolean;
	onShare: () => void;
	onDownload: () => void;
}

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

const formatOptions: { format: MissionFormat; label: string; ratio: string }[] = [
	{ format: 'story', label: 'Story', ratio: '9:16' },
	{ format: 'post', label: 'Post', ratio: '1:1' },
	{ format: 'wide', label: 'Wide', ratio: '16:9' }
];

export function MissionForm({
	mission,
	animateReveals,
	hasPortrait,
	onChange,
	onPortraitChosen,
	canShare,
	onShare,
	onDownload
}: MissionFormProps) {
	return (
		<form className="mission-form" onSubmit={(event) => event.preventDefault()}>
			<div>
				<h1 className="form-heading">Create a mission</h1>
				<p className="form-subheading">Turn anything into a mission and share it.</p>
			</div>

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
				<div className="character-count">
					{mission.briefing.length} / {missionLimits.briefing}
				</div>
			</div>

			<fieldset className="field">
				<legend className="field-label">Pin</legend>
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
							<input
								id="mission-pin-initials"
								className="text-input"
								type="text"
								autoComplete="off"
								aria-label="Pin initials (one or two characters)"
								value={mission.pinInitials}
								maxLength={missionLimits.pinInitials}
								onChange={(event) => onChange({ pinInitials: event.target.value.toUpperCase() })}
							/>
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

			<div className="field">
				<span className="field-label">Portrait</span>
				<div className="photo-row">
					<label className="file-button">
						Choose photo
						<input
							className="visually-hidden"
							type="file"
							accept="image/*"
							onChange={(event) => {
								const file = event.target.files?.[0];
								if (file !== undefined) onPortraitChosen(file);
							}}
						/>
					</label>
					<span className="note">{portraitNote(hasPortrait, mission.pinStyle)}</span>
				</div>
				<p className="note">Your photo stays on this device. It's never uploaded.</p>
			</div>

			<fieldset className="field">
				<legend className="field-label">Map</legend>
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
					<AddressSearch onFound={(place) => onChange({ place })} />
					{mission.place !== null && <p className="note">Showing {mission.place.name}</p>}
					<p className="note">
						Find sends what you type to{' '}
						<a href="https://nominatim.org" target="_blank" rel="noreferrer">
							OpenStreetMap's search
						</a>
						, so a nearby landmark or street works better than your home address. A real map loads
						its pieces from{' '}
						<a href="https://openfreemap.org" target="_blank" rel="noreferrer">
							OpenFreeMap
						</a>
						.
					</p>
				</div>
			</fieldset>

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

			<ExportButtons canShare={canShare} onShare={onShare} onDownload={onDownload} />
		</form>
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
		</div>
	);
}

interface ExportButtonsProps {
	canShare: boolean;
	onShare: () => void;
	onDownload: () => void;
}

function ExportButtons({ canShare, onShare, onDownload }: ExportButtonsProps) {
	if (!canShare) {
		return (
			<button type="button" className="primary-button" onClick={onDownload}>
				Download PNG
			</button>
		);
	}
	return (
		<div className="two-columns">
			<button type="button" className="primary-button" onClick={onShare}>
				Share
			</button>
			<button type="button" className="secondary-button" onClick={onDownload}>
				Download PNG
			</button>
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

function IconGlyph({ name }: { name: IconName }) {
	return (
		<svg
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={iconPaths[name]} />
		</svg>
	);
}

function portraitNote(hasPortrait: boolean, pinStyle: Mission['pinStyle']): string {
	if (hasPortrait) return 'Photo added';
	if (pinStyle === 'icon') return 'No photo: the pin icon is used';
	return 'No photo: the initials are used';
}

function revealClass(animate: boolean): string | undefined {
	if (!animate) return undefined;
	return 'reveal';
}

type SearchStatus =
	| { kind: 'ready' }
	| { kind: 'searching' }
	| { kind: 'not-found'; query: string }
	| { kind: 'failed' };

function AddressSearch({ onFound }: { onFound: (place: Place) => void }) {
	const [query, setQuery] = useState('');
	const [status, setStatus] = useState<SearchStatus>({ kind: 'ready' });

	async function search() {
		const trimmedQuery = query.trim();
		if (trimmedQuery === '' || status.kind === 'searching') return;
		setStatus({ kind: 'searching' });
		try {
			const place = await findPlace(trimmedQuery);
			if (place === null) {
				setStatus({ kind: 'not-found', query: trimmedQuery });
				return;
			}
			setStatus({ kind: 'ready' });
			onFound(place);
		} catch {
			setStatus({ kind: 'failed' });
		}
	}

	const message = searchMessage(status);

	return (
		<div className="field-group">
			<div className="search-row">
				<input
					className="text-input"
					type="text"
					autoComplete="off"
					aria-label="Address or place"
					placeholder="Address or place"
					value={query}
					maxLength={120}
					onChange={(event) => setQuery(event.target.value)}
					onKeyDown={(event) => {
						if (event.key !== 'Enter') return;
						event.preventDefault();
						search();
					}}
				/>
				<button
					type="button"
					className="option-button search-button"
					disabled={status.kind === 'searching'}
					onClick={search}
				>
					{status.kind === 'searching' ? 'Finding…' : 'Find'}
				</button>
			</div>
			{message !== null && (
				<p className="note" role="status">
					{message}
				</p>
			)}
		</div>
	);
}

function searchMessage(status: SearchStatus): string | null {
	if (status.kind === 'not-found') {
		return `No place found for “${status.query}”. Try adding a city or a country.`;
	}
	if (status.kind === 'failed') {
		return "Couldn't reach the map search. Check your connection and try again.";
	}
	return null;
}
