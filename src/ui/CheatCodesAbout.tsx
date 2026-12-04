import { useId, useState, type FormEvent } from 'react';
import { cheatNamed, toggledCheat, type Cheat } from '../mission/cheats';

interface CheatCodesAboutProps {
	headingLevel: 'h2' | 'h3';
	activeCheat: Cheat | null;
	onCheat: (cheat: Cheat) => void;
	focusField?: boolean;
}

export function CheatCodesAbout({
	headingLevel: Heading,
	activeCheat,
	onCheat,
	focusField = false
}: CheatCodesAboutProps) {
	return (
		<>
			<Heading className="about-heading">Cheat codes</Heading>
			<p>
				Cheat codes exist. One of them is your <strong>pay day</strong>; the other one calls the{' '}
				<strong>F</strong>ederal <strong>B</strong>ureau of <strong>I</strong>nvitations, by its
				initials. On a keyboard, type one anywhere.
			</p>
			<p>
				(Cheats are tricky on a phone without a keyboard, so the Bureau left a box right here. Don't
				tell anyone.)
			</p>
			<CheatField activeCheat={activeCheat} onCheat={onCheat} autoFocus={focusField} />
		</>
	);
}

interface CheatFieldProps {
	activeCheat: Cheat | null;
	onCheat: (cheat: Cheat) => void;
	autoFocus: boolean;
}

function CheatField({ activeCheat, onCheat, autoFocus }: CheatFieldProps) {
	const [text, setText] = useState('');
	const [reply, setReply] = useState('');
	const inputId = useId();

	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const cheat = cheatNamed(text);
		setText('');
		if (cheat === null) {
			setReply('Nothing happened. The Federal Bureau of Invitations saw that.');
			return;
		}
		setReply(replyFor(cheat, toggledCheat(activeCheat, cheat)));
		onCheat(cheat);
	}

	return (
		<form className="cheat-field" onSubmit={submit}>
			<label className="visually-hidden" htmlFor={inputId}>
				Cheat code
			</label>
			<input
				id={inputId}
				value={text}
				onChange={(event) => setText(event.target.value)}
				placeholder="Enter a cheat"
				maxLength={20}
				autoComplete="off"
				autoCapitalize="characters"
				spellCheck={false}
				autoFocus={autoFocus}
			/>
			<button type="submit">Enter</button>
			<p className="cheat-field-reply" aria-live="polite">
				{reply}
			</p>
		</form>
	);
}

function replyFor(entered: Cheat, nowActive: Cheat | null): string {
	const name = entered.toUpperCase();
	if (nowActive === null) return `${name} switched off.`;
	return `Cheat activated: ${name}.`;
}
