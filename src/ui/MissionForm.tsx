import { accentPresets, missionLimits, type Mission, type MissionFormat } from '../mission/mission';

type EditableMission = Pick<
	Mission,
	'title' | 'tagLine' | 'briefing' | 'pinInitials' | 'pinLabel' | 'format' | 'accent'
>;

interface MissionFormProps {
	mission: EditableMission;
	hasPortrait: boolean;
	onChange: (changes: Partial<EditableMission>) => void;
	onPortraitChosen: (file: File) => void;
	canShare: boolean;
	onShare: () => void;
	onDownload: () => void;
}

const formatOptions: { format: MissionFormat; label: string; ratio: string }[] = [
	{ format: 'story', label: 'Story', ratio: '9:16' },
	{ format: 'post', label: 'Post', ratio: '1:1' },
	{ format: 'wide', label: 'Wide', ratio: '16:9' }
];

export function MissionForm({
	mission,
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
			<TextField
				id="mission-tag-line"
				label="Tag line"
				value={mission.tagLine}
				maxLength={missionLimits.tagLine}
				onChange={(tagLine) => onChange({ tagLine })}
			/>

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

			<div className="two-columns">
				<TextField
					id="mission-pin-initials"
					label="Pin initials"
					value={mission.pinInitials}
					maxLength={missionLimits.pinInitials}
					onChange={(pinInitials) => onChange({ pinInitials: pinInitials.toUpperCase() })}
				/>
				<TextField
					id="mission-pin-label"
					label="Under the pin"
					value={mission.pinLabel}
					maxLength={missionLimits.pinLabel}
					onChange={(pinLabel) => onChange({ pinLabel })}
				/>
			</div>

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
					<span className="note">
						{hasPortrait ? 'Photo added' : 'No photo: initials are used'}
					</span>
				</div>
			</div>

			<fieldset className="field">
				<legend className="field-label">Colour</legend>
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
