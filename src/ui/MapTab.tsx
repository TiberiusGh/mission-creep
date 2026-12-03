import { useRef } from 'react';
import { missionLimits, type Mission, type PinIcon } from '../mission/mission';
import { randomPlaceOtherThan } from '../mission/places';
import { AddressSearch } from './AddressSearch';
import { CharacterCount, IconChoices, Reveal, TextField } from './FormFields';
import { isPhoneLayout } from './phoneLayout';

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

interface MapTabProps {
	mission: Pick<Mission, 'place' | 'pinStyle' | 'pinInitials' | 'pinIcon' | 'pinLabel'>;
	animateReveals: boolean;
	onChange: (changes: Partial<Mission>) => void;
}

export function MapTab({ mission, animateReveals, onChange }: MapTabProps) {
	const placeRef = useRef<HTMLFieldSetElement>(null);

	function bringPlaceUnderTheTabs() {
		if (!isPhoneLayout()) return;
		requestAnimationFrame(() => placeRef.current?.scrollIntoView({ block: 'start' }));
	}

	return (
		<>
			<fieldset ref={placeRef} className="field">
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
					<AddressSearch
						near={mission.place}
						onFound={(place) => onChange({ place })}
						onSearchStart={bringPlaceUnderTheTabs}
					/>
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
					<Reveal animate={animateReveals} key={mission.pinStyle}>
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
									onChange={(event) => onChange({ pinInitials: event.target.value.toUpperCase() })}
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
					</Reveal>
				</div>
			</fieldset>
			<TextField
				id="mission-pin-label"
				label="Under the pin"
				value={mission.pinLabel}
				maxLength={missionLimits.pinLabel}
				onChange={(pinLabel) => onChange({ pinLabel })}
			/>
		</>
	);
}
