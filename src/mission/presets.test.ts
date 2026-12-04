import { describe, expect, it } from 'vitest';
import { accentPresets, missionLimits } from './mission';
import { presetMissions, randomPreset } from './presets';

describe('presetMissions', () => {
	it('has ten presets with different titles', () => {
		expect(presetMissions).toHaveLength(10);
		expect(new Set(presetMissions.map((preset) => preset.title)).size).toBe(10);
	});

	it.each(presetMissions.map((preset) => [preset.title, preset] as const))(
		'fits "%s" within the form limits',
		(_title, preset) => {
			expect(preset.title.length).toBeLessThanOrEqual(missionLimits.title);
			expect(preset.tagLine.length).toBeLessThanOrEqual(missionLimits.tagLine);
			expect(preset.briefing.length).toBeLessThanOrEqual(missionLimits.briefing);
			expect(preset.pinInitials.length).toBeLessThanOrEqual(missionLimits.pinInitials);
			expect(preset.pinLabel.length).toBeLessThanOrEqual(missionLimits.pinLabel);
		}
	);

	it('only uses the mission colours from the form', () => {
		const colours = accentPresets.map((preset) => preset.hex);
		for (const preset of presetMissions) expect(colours).toContain(preset.accent);
	});
});

describe('randomPreset', () => {
	it('can pick the first and the last preset', () => {
		expect(randomPreset(() => 0)).toBe(presetMissions[0]);
		expect(randomPreset(() => 0.999)).toBe(presetMissions[presetMissions.length - 1]);
	});
});
