import type { ReactNode } from 'react';
import type { IconName } from '../render/icons';
import { IconGlyph } from './IconGlyph';

interface TextFieldProps {
	id: string;
	label: string;
	value: string;
	maxLength: number;
	onChange: (value: string) => void;
}

export function TextField({ id, label, value, maxLength, onChange }: TextFieldProps) {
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

export function CharacterCount({ used, limit }: { used: number; limit: number }) {
	return (
		<div className="character-count">
			{used} / {limit}
		</div>
	);
}

interface IconChoicesProps<Name extends IconName> {
	legend: string;
	options: { name: Name; label: string }[];
	selected: Name;
	onSelect: (name: Name) => void;
}

export function IconChoices<Name extends IconName>({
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

export function Reveal({ animate, children }: { animate: boolean; children: ReactNode }) {
	return <div className={animate ? 'reveal' : undefined}>{children}</div>;
}
