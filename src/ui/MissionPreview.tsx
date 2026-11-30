import { contactEmail } from '../config';
import { useEffect, useState, type RefObject } from 'react';
import { formatSizes, type Mission, type MissionFormat } from '../mission/mission';
import type { Place } from '../mission/places';
import { previewWidth } from '../render/layout';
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

	return (
		<section className="preview-pane" aria-label="Live preview">
			<div className="field-label">Live preview</div>
			<div className="preview-frame" style={{ width: previewWidth(paintedImage.format) }}>
				<canvas
					ref={canvasRef}
					className="preview-canvas"
					style={{ aspectRatio: `${shownSize.width} / ${shownSize.height}` }}
					role="img"
					aria-label={`Mission image: ${mission.title}`}
				/>
			</div>
			<p className="note">
				Exports at {exportSize.width} × {exportSize.height} px ·{' '}
				{mission.place === null ? (
					'map is an original illustration'
				) : (
					<>
						map <RealMapCredit />
					</>
				)}
			</p>
			{mapNote !== null && (
				<p className="note" role="status">
					{mapNote}
				</p>
			)}
			<details className="disclosure">
				<summary>About</summary>
				<h2 className="disclosure-heading">What this is</h2>
				<p>
					Mission Creep turns anything into a mission: a plan, a chore or a party, shown as a
					mission card on a map. Share it as an image, or as an invite link with directions. Made by
					Tiberius.
				</p>
				<h2 className="disclosure-heading">Privacy</h2>
				<p>
					Your photo stays on this device unless you create an invite link. Then the mission, its
					place and your photo are saved on Cloudflare so the link can open on your friends' phones.
					Anyone with the link can see them. To have an invite deleted, email{' '}
					<a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
				</p>
				<p>
					While you type in the place search, your text goes to{' '}
					<a href="https://photon.komoot.io" target="_blank" rel="noreferrer">
						komoot's Photon search
					</a>{' '}
					(OpenStreetMap data), so a nearby landmark or street works better than your home address.
				</p>
				<h2 className="disclosure-heading">Credits</h2>
				<p>
					The drawn map is an original illustration. Real maps: <RealMapCredit />.
				</p>
			</details>
		</section>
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

function RealMapCredit() {
	return (
		<>
			<a href="https://openfreemap.org" target="_blank" rel="noreferrer">
				OpenFreeMap
			</a>{' '}
			<a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">
				© OpenMapTiles
			</a>
			, data{' '}
			<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
				© OpenStreetMap contributors
			</a>
		</>
	);
}
