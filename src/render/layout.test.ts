import { describe, expect, it } from 'vitest';
import { defaultMission, formatSizes, type Mission, type MissionFormat } from '../mission/mission';
import { layoutMission, type Rectangle, type TextStyle } from './layout';

const formats: MissionFormat[] = ['story', 'post', 'wide'];

function halfEmPerCharacter(text: string, style: TextStyle): number {
	const fontSize = Number(/([\d.]+)px/.exec(style.font)?.[1]);
	return text.length * fontSize * 0.5;
}

function missionIn(format: MissionFormat, changes: Partial<Mission> = {}): Mission {
	return { ...defaultMission, format, ...changes };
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
		const layout = layoutMission(missionIn(format), halfEmPerCharacter);
		expect(layout.width * layout.scale).toBeCloseTo(formatSizes[format].width);
		expect(layout.height * layout.scale).toBeCloseTo(formatSizes[format].height);
	});

	it('covers the whole image with the map', () => {
		const layout = layoutMission(missionIn('wide'), halfEmPerCharacter);
		expect(layout.map.x).toBeLessThanOrEqual(0);
		expect(layout.map.y).toBeLessThanOrEqual(0);
		expect(layout.map.x + layout.map.width).toBeGreaterThanOrEqual(layout.width);
		expect(layout.map.y + layout.map.height).toBeGreaterThanOrEqual(layout.height);
	});

	it('writes the title in uppercase and the pin label as typed', () => {
		const layout = layoutMission(missionIn('story'), halfEmPerCharacter);
		expect(layout.infoBox.title.lines.map((line) => line.text).join(' ')).toBe('MEET TIBERIUS');
		expect(layout.pin.label.lines[0].text).toBe('Sat 19:00');
	});

	it('leaves out the tag line row when the tag line is blank', () => {
		const layout = layoutMission(missionIn('story', { tagLine: '   ' }), halfEmPerCharacter);
		expect(layout.infoBox.tagLine).toBeNull();
	});

	it('uses dark text on the default pink accent for the portrait initials', () => {
		const layout = layoutMission(missionIn('story'), halfEmPerCharacter);
		expect(layout.infoBox.portraitInitials.style.color).toBe('#14110F');
	});

	it.each(formats)('keeps the longest %s mission inside the image', (format) => {
		const layout = layoutMission(missionIn(format, longestMission), halfEmPerCharacter);
		expect(layout.infoBox.title.lines.length).toBeLessThanOrEqual(2);
		expect(layout.infoBox.briefing.lines.length).toBeLessThanOrEqual(6);
		expect(isInside(layout.infoBox.box, layout.width, layout.height)).toBe(true);
		expect(isInside(layout.watermark.box, layout.width, layout.height)).toBe(true);
	});

	it.each(formats)('puts the %s card right of the pin, centred on it', (format) => {
		const layout = layoutMission(missionIn(format), halfEmPerCharacter);
		const { box } = layout.infoBox;
		expect(box.x).toBeGreaterThan(layout.pin.x + layout.pin.ringRadius);
		expect(box.y + box.height / 2).toBeCloseTo(layout.pin.y);
	});

	it.each(formats)('keeps the longest %s card clear of the watermark', (format) => {
		const layout = layoutMission(missionIn(format, longestMission), halfEmPerCharacter);
		const cardBottom = layout.infoBox.box.y + layout.infoBox.box.height;
		expect(cardBottom).toBeLessThanOrEqual(layout.watermark.box.y);
	});

	it.each(formats)('puts the %s watermark 12 units from the bottom-right corner', (format) => {
		const layout = layoutMission(missionIn(format), halfEmPerCharacter);
		const { box } = layout.watermark;
		expect(layout.width - (box.x + box.width)).toBeCloseTo(12);
		expect(layout.height - (box.y + box.height)).toBeCloseTo(12);
	});
});
