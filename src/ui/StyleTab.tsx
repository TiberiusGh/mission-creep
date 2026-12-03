import { accentPresets, type Mission, type MissionFormat } from '../mission/mission';

const mapThemeOptions: { theme: Mission['mapTheme']; label: string }[] = [
	{ theme: 'day', label: 'Day' },
	{ theme: 'night', label: 'Night' }
];

const formatOptions: { format: MissionFormat; label: string; ratio: string }[] = [
	{ format: 'story', label: 'Story', ratio: '9:16' },
	{ format: 'post', label: 'Post', ratio: '1:1' },
	{ format: 'wide', label: 'Wide', ratio: '16:9' }
];

interface StyleTabProps {
	mission: Pick<Mission, 'accent' | 'mapTheme' | 'format'>;
	onChange: (changes: Partial<Mission>) => void;
}

export function StyleTab({ mission, onChange }: StyleTabProps) {
	return (
		<>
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
		</>
	);
}
