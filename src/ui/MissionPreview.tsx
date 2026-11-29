import { useEffect, useState, type RefObject } from 'react';
import { formatSizes, type Mission } from '../mission/mission';
import { previewWidth } from '../render/layout';
import { loadMapAndFonts, paintMission } from '../render/renderMission';

interface MissionPreviewProps {
	mission: Mission;
	portrait: ImageBitmap | null;
	canvasRef: RefObject<HTMLCanvasElement | null>;
}

export function MissionPreview({ mission, portrait, canvasRef }: MissionPreviewProps) {
	const fontLoads = useFontLoadCount();

	useEffect(() => {
		let isLatestRender = true;
		loadMapAndFonts(mission).then((map) => {
			const canvas = canvasRef.current;
			if (!isLatestRender || canvas === null) return;
			paintMission(canvas, mission, map, portrait);
		});
		return () => {
			isLatestRender = false;
		};
	}, [mission, portrait, canvasRef, fontLoads]);

	const exportSize = formatSizes[mission.format];

	return (
		<section className="preview-pane" aria-label="Live preview">
			<div className="field-label">Live preview</div>
			<div className="preview-frame" style={{ width: previewWidth(mission.format) }}>
				<canvas
					ref={canvasRef}
					className="preview-canvas"
					width={exportSize.width}
					height={exportSize.height}
					role="img"
					aria-label={`Mission image: ${mission.title}`}
				/>
			</div>
			<p className="note">
				Exports at {exportSize.width} × {exportSize.height} px · map is an original illustration
			</p>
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
