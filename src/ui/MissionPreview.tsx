import { useEffect, useState, type RefObject } from 'react';
import { formatSizes, type Mission } from '../mission/mission';
import { previewWidth, type MissionLayout } from '../render/layout';
import { loadMapAndFonts, paintMission } from '../render/renderMission';

interface MissionPreviewProps {
	mission: Mission;
	portrait: ImageBitmap | null;
	canvasRef: RefObject<HTMLCanvasElement | null>;
}

interface PulseRing {
	leftPercent: number;
	topPercent: number;
	widthPercent: number;
}

export function MissionPreview({ mission, portrait, canvasRef }: MissionPreviewProps) {
	const [pulseRing, setPulseRing] = useState<PulseRing | null>(null);

	useEffect(() => {
		let isLatestRender = true;
		loadMapAndFonts(mission).then((map) => {
			const canvas = canvasRef.current;
			if (!isLatestRender || canvas === null) return;
			const layout = paintMission(canvas, mission, map, portrait);
			setPulseRing(pulseRingAround(layout));
		});
		return () => {
			isLatestRender = false;
		};
	}, [mission, portrait, canvasRef]);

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
				{pulseRing !== null && (
					<span
						className="pulse-ring"
						aria-hidden="true"
						style={{
							left: `${pulseRing.leftPercent}%`,
							top: `${pulseRing.topPercent}%`,
							width: `${pulseRing.widthPercent}%`
						}}
					/>
				)}
			</div>
			<p className="note">
				Exports at {exportSize.width} × {exportSize.height} px · map is an original illustration
			</p>
		</section>
	);
}

function pulseRingAround(layout: MissionLayout): PulseRing {
	const ringOutset = 12;
	const diameter = (layout.pin.radius + ringOutset) * 2;
	return {
		leftPercent: (layout.pin.x / layout.width) * 100,
		topPercent: (layout.pin.y / layout.height) * 100,
		widthPercent: (diameter / layout.width) * 100
	};
}
