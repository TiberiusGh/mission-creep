import { missionLimits, type Mission, type TagIcon } from '../mission/mission';
import { CharacterCount, IconChoices, Reveal, TextField } from './FormFields';

const tagIconOptions: { name: TagIcon; label: string }[] = [
	{ name: 'info', label: 'Info' },
	{ name: 'heart', label: 'Heart' },
	{ name: 'cash', label: 'Cash' },
	{ name: 'clock', label: 'Clock' }
];

interface CardTabProps {
	mission: Pick<Mission, 'title' | 'tagLine' | 'tagIcon' | 'briefing' | 'pinStyle'>;
	animateReveals: boolean;
	portraitUrl: string | null;
	onChange: (changes: Partial<Mission>) => void;
	onPortraitChosen: (file: File) => void;
	onPortraitRemoved: () => void;
}

export function CardTab({
	mission,
	animateReveals,
	portraitUrl,
	onChange,
	onPortraitChosen,
	onPortraitRemoved
}: CardTabProps) {
	return (
		<>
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
					<Reveal animate={animateReveals}>
						<IconChoices
							legend="Tag line icon"
							options={tagIconOptions}
							selected={mission.tagIcon}
							onSelect={(tagIcon) => onChange({ tagIcon })}
						/>
					</Reveal>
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
		</>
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

function portraitNote(pinStyle: Mission['pinStyle']): string {
	if (pinStyle === 'icon') return 'No photo: the pin icon is used';
	return 'No photo: the initials are used';
}
