import {
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
	type Dispatch,
	type ReactNode,
	type Ref,
	type SetStateAction
} from 'react';
import { createPortal } from 'react-dom';
import { textColorOnAccent } from '../lib/contrast';
import type { Invite } from '../mission/invite';
import { iconPaths } from '../render/icons';
import type { InviteMapHandle } from '../render/inviteMap';
import type { CapturedView } from '../render/renderMission';

const pinRadius = 18;
const pinTipY = 24;
const pinPointSpread = 0.42;
const ringRadius = 24.4;
const ringGapAngle = 0.45;
const ringSegmentAngle = Math.PI / 2 - ringGapAngle;

export interface InviteMapControls {
	captureView: () => Promise<CapturedView>;
}

interface InviteMapProps {
	ref?: Ref<InviteMapControls>;
	zoomedOutBy?: number;
	invite: Invite;
	locked: boolean;
	card: ReactNode;
	cardShown: boolean;
	setCardShown: Dispatch<SetStateAction<boolean>>;
}

export function InviteMap({
	ref,
	invite,
	locked,
	card,
	cardShown,
	setCardShown,
	zoomedOutBy = 0
}: InviteMapProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const [pinElement] = useState(pinHolder);
	const [cardElement] = useState(cardHolder);
	const [failed, setFailed] = useState(false);
	const mapHandle = useRef<InviteMapHandle | null>(null);
	const { place, mapTheme } = invite;

	useImperativeHandle(ref, () => ({
		captureView: () => {
			if (mapHandle.current === null) return Promise.reject(new Error('The map is not ready.'));
			return mapHandle.current.captureView();
		}
	}));

	useEffect(() => {
		const container = containerRef.current;
		if (container === null) return;
		let cancelled = false;
		import('../render/inviteMap')
			.then(({ showInviteMap }) => {
				if (cancelled) return;
				mapHandle.current = showInviteMap(
					container,
					pinElement,
					cardElement,
					place,
					mapTheme,
					() => setCardShown(false),
					zoomedOutBy
				);
				mapHandle.current.whenDrawn(startDownloadingEditor);
			})
			.catch(() => setFailed(true));
		return () => {
			cancelled = true;
			mapHandle.current?.remove();
			mapHandle.current = null;
		};
	}, [place, mapTheme, pinElement, cardElement, setCardShown, zoomedOutBy]);

	useEffect(() => {
		if (cardShown) mapHandle.current?.bringCardIntoView();
	}, [cardShown]);

	return (
		<>
			<div ref={containerRef} className="invite-map" inert={locked} />
			{failed && <p className="invite-map-failed">The map couldn't load.</p>}
			{createPortal(
				<InvitePin
					invite={invite}
					cardShown={cardShown}
					onTap={() => setCardShown((shown) => !shown)}
				/>,
				pinElement
			)}
			{createPortal(card, cardElement)}
		</>
	);
}

function startDownloadingEditor() {
	// The logo leads to the editor; its code is then already in the browser's cache.
	void import('./App');
}

function cardHolder(): HTMLDivElement {
	const element = document.createElement('div');
	element.className = 'invite-card-holder';
	return element;
}

function pinHolder(): HTMLDivElement {
	const element = document.createElement('div');
	element.className = 'invite-pin-holder';
	return element;
}

interface InvitePinProps {
	invite: Invite;
	cardShown: boolean;
	onTap: () => void;
}

function pinButtonName(
	pin: Pick<Invite, 'pinStyle' | 'pinInitials' | 'pinLabel'>,
	cardShown: boolean
): string {
	const action = cardShown ? 'Hide the mission card' : 'Show the mission card';
	const initials = pin.pinStyle === 'initials' ? pin.pinInitials : '';
	const visibleText = [initials, pin.pinLabel].filter((text) => text !== '').join(' ');
	if (visibleText === '') return action;
	return `${visibleText}: ${action.toLowerCase()}`;
}

function InvitePin({ invite, cardShown, onTap }: InvitePinProps) {
	const markColor = textColorOnAccent(invite.accent);
	return (
		<button
			type="button"
			className="invite-pin"
			aria-label={pinButtonName(invite, cardShown)}
			aria-expanded={cardShown}
			aria-controls="invite-mission-card"
			onClick={onTap}
		>
			<svg width="56" height="56" viewBox="-28 -28 56 56" aria-hidden="true">
				<path className="invite-pin-marker" d={pinMarkerPath()} fill={invite.accent} />
				<BrokenRing color="rgba(14, 16, 22, 0.35)" width={3.5} />
				<BrokenRing color="rgba(255, 255, 255, 0.95)" width={1.5} />
				{invite.pinStyle === 'initials' ? (
					<text
						className="invite-pin-initials"
						textAnchor="middle"
						dominantBaseline="central"
						fill={markColor}
					>
						{invite.pinInitials}
					</text>
				) : (
					<path
						d={iconPaths[invite.pinIcon]}
						transform="translate(-11 -11) scale(0.92)"
						fill="none"
						stroke={markColor}
						strokeWidth="2.2"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				)}
			</svg>
			{/* The space keeps the initials and the label apart in the pin's text, as in its name. */}{' '}
			{invite.pinLabel !== '' && <span className="invite-pin-label">{invite.pinLabel}</span>}
		</button>
	);
}

function BrokenRing({ color, width }: { color: string; width: number }) {
	const firstSegmentStart = -Math.PI / 4 + ringGapAngle / 2;
	return (
		<circle
			r={ringRadius}
			fill="none"
			stroke={color}
			strokeWidth={width}
			strokeLinecap="round"
			strokeDasharray={`${ringSegmentAngle * ringRadius} ${ringGapAngle * ringRadius}`}
			transform={`rotate(${(firstSegmentStart * 180) / Math.PI})`}
		/>
	);
}

function pinMarkerPath(): string {
	const startAngle = Math.PI / 2 + pinPointSpread;
	const endAngle = Math.PI / 2 - pinPointSpread;
	const start = `${pinRadius * Math.cos(startAngle)} ${pinRadius * Math.sin(startAngle)}`;
	const end = `${pinRadius * Math.cos(endAngle)} ${pinRadius * Math.sin(endAngle)}`;
	return `M ${start} A ${pinRadius} ${pinRadius} 0 1 1 ${end} L 0 ${pinTipY} Z`;
}
