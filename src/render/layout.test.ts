import { describe, expect, it } from 'vitest';
import { defaultMission, formatSizes, type Mission, type MissionFormat } from '../mission/mission';
import { layoutMission, layoutView, type MapFacts, type Rectangle, type TextStyle } from './layout';

const formats: MissionFormat[] = ['story', 'post', 'wide'];

function halfEmPerCharacter(text: string, style: TextStyle): number {
	const fontSize = Number(/([\d.]+)px/.exec(style.font)?.[1]);
	return text.length * fontSize * 0.5;
}

const everywhereLand: MapFacts = {
	isLand: () => true,
	placeNames: [],
	placeNameColor: '#5B6475',
	credit: null
};

function missionIn(format: MissionFormat, changes: Partial<Mission> = {}): Mission {
	return { ...defaultMission, format, ...changes };
}

function overlaps(first: Rectangle, second: Rectangle): boolean {
	return (
		first.x < second.x + second.width &&
		second.x < first.x + first.width &&
		first.y < second.y + second.height &&
		second.y < first.y + first.height
	);
}

function isInside(inner: Rectangle, width: number, height: number): boolean {
	return (
		inner.x >= 0 &&
		inner.y >= 0 &&
		inner.x + inner.width <= width &&
		inner.y + inner.height <= height
	);
}

const longestMission: Partial<Mission> = {
	title: 'W'.repeat(28),
	tagLine: 'W '.repeat(20).trim(),
	briefing: 'Wide words '.repeat(15).trim()
};

describe('layoutMission', () => {
	it.each(formats)('scales the %s layout up to the export size', (format) => {
		const layout = layoutMission(missionIn(format), halfEmPerCharacter, everywhereLand);
		expect(layout.width * layout.scale).toBeCloseTo(formatSizes[format].width);
		expect(layout.height * layout.scale).toBeCloseTo(formatSizes[format].height);
	});

	it('covers the whole image with the map', () => {
		const layout = layoutMission(missionIn('wide'), halfEmPerCharacter, everywhereLand);
		expect(layout.map.x).toBeLessThanOrEqual(0);
		expect(layout.map.y).toBeLessThanOrEqual(0);
		expect(layout.map.x + layout.map.width).toBeGreaterThanOrEqual(layout.width);
		expect(layout.map.y + layout.map.height).toBeGreaterThanOrEqual(layout.height);
	});

	it('writes the title in uppercase and the pin label as typed', () => {
		const layout = layoutMission(missionIn('story'), halfEmPerCharacter, everywhereLand);
		expect(layout.infoBox.title.lines.map((line) => line.text).join(' ')).toBe('MEET TIBERIUS');
		expect(layout.pin.label.lines[0].text).toBe('Sat 19:00');
	});

	it('puts the chosen icon in front of the tag line', () => {
		const layout = layoutMission(
			missionIn('story', { tagIcon: 'clock' }),
			halfEmPerCharacter,
			everywhereLand
		);
		expect(layout.infoBox.tagLine?.iconName).toBe('clock');
	});

	it('shows the chosen icon on the pin and on the portrait square', () => {
		const layout = layoutMission(
			missionIn('story', { pinStyle: 'icon', pinIcon: 'question' }),
			halfEmPerCharacter,
			everywhereLand
		);
		expect(layout.pin.mark).toMatchObject({ kind: 'icon', name: 'question', color: '#14110F' });
		expect(layout.infoBox.portraitMark).toMatchObject({
			kind: 'icon',
			name: 'question',
			color: '#14110F'
		});
	});

	it('leaves out the tag line row when the tag line is blank', () => {
		const layout = layoutMission(
			missionIn('story', { tagLine: '   ' }),
			halfEmPerCharacter,
			everywhereLand
		);
		expect(layout.infoBox.tagLine).toBeNull();
	});

	it('uses dark text on the default pink accent for the portrait initials', () => {
		const layout = layoutMission(missionIn('story'), halfEmPerCharacter, everywhereLand);
		const { portraitMark } = layout.infoBox;
		expect(portraitMark.kind === 'initials' && portraitMark.text.style.color).toBe('#14110F');
	});

	it.each(formats)('keeps the longest %s mission inside the image', (format) => {
		const layout = layoutMission(
			missionIn(format, longestMission),
			halfEmPerCharacter,
			everywhereLand
		);
		expect(layout.infoBox.title.lines.length).toBeLessThanOrEqual(2);
		expect(layout.infoBox.briefing.lines.length).toBeLessThanOrEqual(6);
		expect(isInside(layout.infoBox.box, layout.width, layout.height)).toBe(true);
		expect(isInside(layout.watermark.box, layout.width, layout.height)).toBe(true);
	});

	it.each(formats)('puts the %s card right of the pin, centred on it', (format) => {
		const layout = layoutMission(missionIn(format), halfEmPerCharacter, everywhereLand);
		const { box } = layout.infoBox;
		expect(box.x).toBeGreaterThan(layout.pin.x + layout.pin.ringRadius);
		expect(box.y + box.height / 2).toBeCloseTo(layout.pin.y);
	});

	it.each(formats)('keeps the longest %s card clear of the watermark', (format) => {
		const layout = layoutMission(
			missionIn(format, longestMission),
			halfEmPerCharacter,
			everywhereLand
		);
		const cardBottom = layout.infoBox.box.y + layout.infoBox.box.height;
		expect(cardBottom).toBeLessThanOrEqual(layout.watermark.box.y);
	});

	it.each(formats)('shows map icons on the %s image', (format) => {
		expect(
			layoutMission(missionIn(format), halfEmPerCharacter, everywhereLand).mapIcons.length
		).toBeGreaterThan(0);
	});

	it.each(formats)(
		'keeps the %s map icons clear of the pin, the longest card and the watermark',
		(format) => {
			const layout = layoutMission(
				missionIn(format, longestMission),
				halfEmPerCharacter,
				everywhereLand
			);
			const { pin } = layout;
			const pinAndLabel = {
				x: pin.x - 30,
				y: pin.y - pin.ringRadius,
				width: 60,
				height: pin.ringRadius + 45
			};
			for (const icon of layout.mapIcons) {
				expect(isInside(icon.badge, layout.width, layout.height)).toBe(true);
				expect(overlaps(icon.badge, pinAndLabel)).toBe(false);
				expect(overlaps(icon.badge, layout.infoBox.box)).toBe(false);
				expect(overlaps(icon.badge, layout.watermark.box)).toBe(false);
			}
		}
	);

	it.each(formats)(
		'keeps the %s map squares clear of the pin, the longest card, the watermark and the icons',
		(format) => {
			const layout = layoutMission(
				missionIn(format, longestMission),
				halfEmPerCharacter,
				everywhereLand
			);
			const { pin } = layout;
			const pinAndLabel = {
				x: pin.x - 30,
				y: pin.y - pin.ringRadius,
				width: 60,
				height: pin.ringRadius + 45
			};
			expect(layout.mapDots.length).toBeGreaterThan(10);
			for (const dot of layout.mapDots) {
				expect(isInside(dot.area, layout.width, layout.height)).toBe(true);
				expect(overlaps(dot.area, pinAndLabel)).toBe(false);
				expect(overlaps(dot.area, layout.infoBox.box)).toBe(false);
				expect(overlaps(dot.area, layout.watermark.box)).toBe(false);
				for (const icon of layout.mapIcons) {
					expect(overlaps(dot.area, icon.badge)).toBe(false);
				}
			}
		}
	);

	it.each(formats)('puts the %s map squares and icons only on land', (format) => {
		const westHalfIsLand = (mapX: number) => mapX < 400;
		const layout = layoutMission(missionIn(format), halfEmPerCharacter, {
			...everywhereLand,
			isLand: westHalfIsLand
		});
		const toMapX = (x: number) => ((x - layout.map.x) * 800) / layout.map.width;
		for (const dot of layout.mapDots) {
			expect(toMapX(dot.area.x + dot.area.width)).toBeLessThan(400);
		}
		for (const icon of layout.mapIcons) {
			expect(toMapX(icon.badge.x + icon.badge.width)).toBeLessThan(400);
		}
	});

	it.each(formats)(
		'credits the real map in the %s watermark and keeps icons clear of it',
		(format) => {
			const realMap = { ...everywhereLand, credit: '© OpenStreetMap contributors' };
			const layout = layoutMission(missionIn(format), halfEmPerCharacter, realMap);
			expect(layout.watermark.text.lines[0].text).toContain('© OpenStreetMap contributors');
			expect(isInside(layout.watermark.box, layout.width, layout.height)).toBe(true);
			for (const icon of layout.mapIcons) {
				expect(overlaps(icon.badge, layout.watermark.box)).toBe(false);
			}
		}
	);

	it('writes the place names in the colour the map provides', () => {
		const nightNames = {
			...everywhereLand,
			placeNames: [{ text: 'OLD TOWN', x: 230, y: 335 }],
			placeNameColor: '#9AA3C7'
		};
		const layout = layoutMission(missionIn('story'), halfEmPerCharacter, nightNames);
		expect(layout.mapLabels.style.color).toBe('#9AA3C7');
	});

	it('draws only the place names the map provides', () => {
		const withNames = { ...everywhereLand, placeNames: [{ text: 'OLD TOWN', x: 230, y: 335 }] };
		expect(
			layoutMission(missionIn('story'), halfEmPerCharacter, withNames).mapLabels.lines
		).toHaveLength(1);
		expect(
			layoutMission(missionIn('story'), halfEmPerCharacter, everywhereLand).mapLabels.lines
		).toEqual([]);
	});

	it.each(formats)('puts the %s watermark 12 units from the bottom-right corner', (format) => {
		const layout = layoutMission(missionIn(format), halfEmPerCharacter, everywhereLand);
		const { box } = layout.watermark;
		expect(layout.width - (box.x + box.width)).toBeCloseTo(12);
		expect(layout.height - (box.y + box.height)).toBeCloseTo(12);
	});
});

describe('layoutView', () => {
	const frame = { width: 459, height: 932, pinX: 124, pinY: 410 };
	const noMarks = { icons: [], squares: [] };

	it('covers the whole frame with the map and keeps the scale it is given', () => {
		const layout = layoutView(
			missionIn('story'),
			frame,
			2.55,
			halfEmPerCharacter,
			'© OSM',
			noMarks
		);
		expect(layout.map).toEqual({ x: 0, y: 0, width: 459, height: 932 });
		expect(layout.scale).toBe(2.55);
	});

	it('puts the pin where the view shows it, with the card beside it', () => {
		const layout = layoutView(missionIn('story'), frame, 1, halfEmPerCharacter, '© OSM', noMarks);
		expect(layout.pin.x).toBe(124);
		expect(layout.pin.y).toBe(410);
		expect(layout.infoBox.box.x).toBeGreaterThan(124);
	});

	it('draws the marks it is given, but not under the card or outside the frame', () => {
		const layout = layoutView(missionIn('story'), frame, 1, halfEmPerCharacter, '© OSM', {
			icons: [
				{ name: 'food', x: 40, y: 60, color: '#F6D278' },
				{ name: 'car', x: 300, y: 410, color: '#C6A2F0' },
				{ name: 'gym', x: 470, y: 60, color: '#5CC8B8' }
			],
			squares: [
				{ x: 60, y: 800, color: '#F7D3C8' },
				{ x: 300, y: 405, color: '#5CC46C' }
			]
		});
		expect(layout.mapIcons.map((icon) => icon.name)).toEqual(['food']);
		expect(layout.mapDots).toHaveLength(1);
	});
});
