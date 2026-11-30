import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { textColorOnAccent } from '../lib/contrast';
import type { Invite } from '../mission/invite';
import { iconPaths } from '../render/icons';
import type { InviteMapHandle } from '../render/inviteMap';

const pinRadius = 18;
const pinTipY = 24;
const pinPointSpread = 0.42;
const ringRadius = 24.4;
const ringGapAngle = 0.45;
const ringSegmentAngle = Math.PI / 2 - ringGapAngle;

interface InviteMapProps {
	invite: Invite;
	pinLabel: string;
	cardRef: RefObject<HTMLElement | null>;
}

export function InviteMap({ invite, pinLabel, cardRef }: InviteMapProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const [pinElement] = useState(pinHolder);
	const [failed, setFailed] = useState(false);
	const { place, mapTheme } = invite;

	useEffect(() => {
		const container = containerRef.current;
		const card = cardRef.current;
		if (container === null) return;
		let map: InviteMapHandle | null = null;
		let cancelled = false;
		const keepPinAboveCard = () => map?.coverBottom(heightCoveredBy(card));
		const cardWatcher = new ResizeObserver(keepPinAboveCard);
		if (card !== null) cardWatcher.observe(card);
		window.addEventListener('resize', keepPinAboveCard);
		import('../render/inviteMap')
			.then(({ showInviteMap }) => {
				if (cancelled) return;
				map = showInviteMap(container, pinElement, place, mapTheme, heightCoveredBy(card));
			})
			.catch(() => setFailed(true));
		return () => {
			cancelled = true;
			cardWatcher.disconnect();
			window.removeEventListener('resize', keepPinAboveCard);
			map?.remove();
		};
	}, [place, mapTheme, pinElement, cardRef]);

	return (
		<>
			<div ref={containerRef} className="invite-map" />
			{failed && <p className="invite-map-failed">The map couldn't load.</p>}
			{createPortal(<InvitePin invite={invite} label={pinLabel} />, pinElement)}
		</>
	);
}

function heightCoveredBy(card: HTMLElement | null): number {
	if (card === null) return 0;
	const cardTop = card.getBoundingClientRect().top + window.scrollY;
	return Math.max(0, window.innerHeight - cardTop);
}

function pinHolder(): HTMLDivElement {
	const element = document.createElement('div');
	element.className = 'invite-pin-holder';
	return element;
}

function InvitePin({ invite, label }: { invite: Invite; label: string }) {
	const markColor = textColorOnAccent(invite.accent);
	return (
		<div className="invite-pin">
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
			{label !== '' && <span className="invite-pin-label">{label}</span>}
		</div>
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
