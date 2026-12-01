import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { formatSizes, type Mission, type MissionFormat } from '../mission/mission';
import type { Place } from '../mission/places';
import { pinHeightFraction, previewWidth } from '../render/layout';
import { partlyHiddenStripImageTop } from '../render/previewStrip';
import { loadMapAndFonts, paintMission } from '../render/renderMission';

interface PaintedImage {
	format: MissionFormat;
	placeName: string | null;
	realMapFailed: boolean;
}

interface MissionPreviewProps {
	mission: Mission;
	portrait: ImageBitmap | null;
	canvasRef: RefObject<HTMLCanvasElement | null>;
}

export function MissionPreview({ mission, portrait, canvasRef }: MissionPreviewProps) {
	const fontLoads = useFontLoadCount();
	const frameRef = useRef<HTMLDivElement>(null);
	const frameView = useFrameView(frameRef);
	const [paintedImage, setPaintedImage] = useState<PaintedImage>(() => ({
		format: mission.format,
		placeName: null,
		realMapFailed: false
	}));

	useEffect(() => {
		let isLatestRender = true;
		loadMapAndFonts(mission).then(({ map, realMapFailed }) => {
			const canvas = canvasRef.current;
			if (!isLatestRender || canvas === null) return;
			paintMission(canvas, mission, map, portrait);
			setPaintedImage({
				format: mission.format,
				placeName: mission.place?.name ?? null,
				realMapFailed
			});
		});
		return () => {
			isLatestRender = false;
		};
	}, [mission, portrait, canvasRef, fontLoads]);

	const exportSize = formatSizes[mission.format];
	const shownSize = formatSizes[paintedImage.format];
	const mapNote = mapNoteFor(mission, paintedImage);
	const frameStyle = previewFrameStyle(paintedImage.format, frameView);

	return (
		<section className="preview-pane" aria-label="Live preview">
			<div className="field-label preview-label">Live preview</div>
			<div className="preview-frame" ref={frameRef} style={frameStyle}>
				<canvas
					ref={canvasRef}
					className="preview-canvas"
					style={{ aspectRatio: `${shownSize.width} / ${shownSize.height}` }}
					role="img"
					aria-label={`Mission image: ${mission.title}`}
				/>
			</div>
			<p className="note export-size">
				Exports at {exportSize.width} × {exportSize.height} px
			</p>
			{mapNote !== null && (
				<p className="note map-note" role="status">
					{mapNote}
				</p>
			)}
		</section>
	);
}

interface FrameView {
	width: number;
	height: number;
	visibleHeight: number;
}

function previewFrameStyle(format: MissionFormat, frame: FrameView): CSSProperties {
	const { width, height } = formatSizes[format];
	const imageHeight = (frame.width * height) / width;
	const pinHeight = imageHeight * pinHeightFraction(format);
	const top = partlyHiddenStripImageTop(imageHeight, pinHeight, frame.height, frame.visibleHeight);
	return {
		'--preview-width': `${previewWidth(format)}px`,
		'--strip-top': `${top}px`
	} as CSSProperties;
}

function useFrameView(ref: RefObject<HTMLElement | null>): FrameView {
	const [view, setView] = useState<FrameView>({ width: 0, height: 0, visibleHeight: 0 });
	useEffect(() => {
		const element = ref.current;
		if (element === null) return;
		const measure = () => {
			const next = frameViewOf(element);
			setView((current) => (isSameView(current, next) ? current : next));
		};
		const observer = new ResizeObserver(measure);
		observer.observe(element);
		window.addEventListener('scroll', measure, { passive: true });
		return () => {
			observer.disconnect();
			window.removeEventListener('scroll', measure);
		};
	}, [ref]);
	return view;
}

function frameViewOf(element: HTMLElement): FrameView {
	const { width, height, top } = element.getBoundingClientRect();
	const hiddenAbove = Math.min(height, Math.max(0, -top));
	return { width, height, visibleHeight: height - hiddenAbove };
}

function isSameView(first: FrameView, second: FrameView): boolean {
	return (
		first.width === second.width &&
		first.height === second.height &&
		first.visibleHeight === second.visibleHeight
	);
}

function useFontLoadCount(): number {
	const [fontLoads, setFontLoads] = useState(0);
	useEffect(() => {
		const countFontLoad = () => setFontLoads((count) => count + 1);
		document.fonts.addEventListener('loadingdone', countFontLoad);
		return () => document.fonts.removeEventListener('loadingdone', countFontLoad);
	}, []);
	return fontLoads;
}

function mapNoteFor(
	mission: { place: Place | null; format: MissionFormat },
	paintedImage: PaintedImage
): string | null {
	const { place } = mission;
	const placeName = place?.name ?? null;
	const isStillPainting =
		paintedImage.placeName !== placeName || paintedImage.format !== mission.format;
	if (place !== null && isStillPainting) return `Loading the map of ${place.name}…`;
	if (paintedImage.realMapFailed) return "The real map couldn't load, so the drawn map is shown.";
	return null;
}
