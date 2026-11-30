import type { MapOptions } from 'maplibre-gl';
import type { MapTheme } from '../mission/mission';

type MapStyle = Exclude<MapOptions['style'], string | undefined>;
type Layer = MapStyle['layers'][number];
type LineLayer = Extract<Layer, { type: 'line' }>;
type FillLayer = Extract<Layer, { type: 'fill' }>;
type LineWidth = NonNullable<NonNullable<LineLayer['paint']>['line-width']>;
type Filter = NonNullable<FillLayer['filter']>;

const source = 'openmaptiles';

export const waterLayerIds = ['water', 'waterway'];

export interface MapPalette {
	land: string;
	grass: string;
	wood: string;
	wetland: string;
	sand: string;
	town: string;
	industrial: string;
	park: string;
	water: string;
	building: string;
	buildingShadow: string;
	roadEdge: string;
	road: string;
	motorwayEdge: string;
	motorway: string;
	rail: string;
	placeName: string;
	waterName: string;
	halo: string;
}

export const mapPalettes: Record<MapTheme, MapPalette> = {
	day: {
		land: '#C3D2BD',
		grass: '#9CC79A',
		wood: '#86B98A',
		wetland: '#7DB394',
		sand: '#E9DCB6',
		town: '#D6DADC',
		industrial: '#CBD0D3',
		park: '#93C792',
		water: '#5AA6C8',
		building: '#EEF0F1',
		buildingShadow: '#A9B2B6',
		roadEdge: '#9DA9AE',
		road: '#FFFFFF',
		motorwayEdge: '#7E8C93',
		motorway: '#FFFFFF',
		rail: '#A3ACB1',
		placeName: '#3F4A50',
		waterName: '#2F6F8F',
		halo: '#FFFFFF'
	},
	night: {
		land: '#1C2034',
		grass: '#1F3934',
		wood: '#1A322E',
		wetland: '#1D3A3E',
		sand: '#3A3550',
		town: '#252A40',
		industrial: '#2A2E44',
		park: '#203D37',
		water: '#0B2A48',
		building: '#383F5E',
		buildingShadow: '#10131F',
		roadEdge: '#11142A',
		road: '#555B7C',
		motorwayEdge: '#0D1022',
		motorway: '#957BB9',
		rail: '#3B4060',
		placeName: '#C3CAE6',
		waterName: '#7FA9D6',
		halo: '#12152A'
	}
};

export function mapStyleFor(theme: MapTheme): MapStyle {
	const colours = mapPalettes[theme];
	return {
		version: 8,
		glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
		sources: {
			[source]: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' }
		},
		layers: [
			{ id: 'land', type: 'background', paint: { 'background-color': colours.land } },
			fillLayer('wood', 'landcover', ['==', ['get', 'class'], 'wood'], colours.wood),
			fillLayer(
				'grass',
				'landcover',
				['match', ['get', 'class'], ['grass', 'farmland'], true, false],
				colours.grass
			),
			fillLayer('wetland', 'landcover', ['==', ['get', 'class'], 'wetland'], colours.wetland),
			fillLayer('sand', 'landcover', ['==', ['get', 'class'], 'sand'], colours.sand),
			fillLayer(
				'town',
				'landuse',
				[
					'match',
					['get', 'class'],
					['residential', 'suburb', 'neighbourhood', 'quarter'],
					true,
					false
				],
				colours.town
			),
			fillLayer(
				'industrial',
				'landuse',
				['match', ['get', 'class'], ['commercial', 'industrial', 'retail', 'railway'], true, false],
				colours.industrial
			),
			fillLayer(
				'park',
				'park',
				['match', ['geometry-type'], ['MultiPolygon', 'Polygon'], true, false],
				colours.park
			),
			fillLayer('water', 'water', ['!=', ['get', 'brunnel'], 'tunnel'], colours.water),
			{
				id: 'waterway',
				type: 'line',
				source,
				'source-layer': 'waterway',
				paint: { 'line-color': colours.water, 'line-width': roadWidth(2) }
			},
			{
				id: 'building-shadow',
				type: 'fill',
				source,
				'source-layer': 'building',
				minzoom: 13,
				paint: { 'fill-color': colours.buildingShadow, 'fill-translate': [1.2, 1.2] }
			},
			{
				id: 'building',
				type: 'fill',
				source,
				'source-layer': 'building',
				minzoom: 13,
				paint: { 'fill-color': colours.building }
			},
			{
				id: 'rail',
				type: 'line',
				source,
				'source-layer': 'transportation',
				filter: ['==', ['get', 'class'], 'rail'],
				paint: { 'line-color': colours.rail, 'line-width': 1.2 }
			},
			...roadLayers('minor-road', ['minor', 'service'], 2.2, colours.roadEdge, colours.road),
			...roadLayers(
				'main-road',
				['tertiary', 'secondary', 'primary', 'trunk'],
				3.6,
				colours.roadEdge,
				colours.road
			),
			...roadLayers('motorway', ['motorway'], 5, colours.motorwayEdge, colours.motorway),
			{
				id: 'water-name',
				type: 'symbol',
				source,
				'source-layer': 'water_name',
				layout: {
					'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']],
					'text-font': ['Noto Sans Italic'],
					'text-size': 13,
					'text-max-width': 8
				},
				paint: {
					'text-color': colours.waterName,
					'text-halo-color': colours.halo,
					'text-halo-width': 1.4
				}
			},
			{
				id: 'place-name',
				type: 'symbol',
				source,
				'source-layer': 'place',
				filter: [
					'match',
					['get', 'class'],
					['city', 'town', 'village', 'suburb', 'neighbourhood', 'quarter', 'island'],
					true,
					false
				],
				layout: {
					'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']],
					'text-font': ['Noto Sans Regular'],
					'text-size': ['match', ['get', 'class'], ['city', 'town'], 16, 13],
					'text-max-width': 8
				},
				paint: {
					'text-color': colours.placeName,
					'text-halo-color': colours.halo,
					'text-halo-width': 1.6
				}
			}
		]
	};
}

function fillLayer(id: string, sourceLayer: string, filter: Filter, colour: string): Layer {
	return {
		id,
		type: 'fill',
		source,
		'source-layer': sourceLayer,
		filter,
		paint: { 'fill-color': colour }
	};
}

function roadLayers(
	id: string,
	classes: string[],
	width: number,
	edgeColour: string,
	roadColour: string
): Layer[] {
	const filter: Filter = [
		'all',
		['match', ['get', 'class'], classes, true, false],
		['!=', ['get', 'brunnel'], 'tunnel']
	];
	const layout = { 'line-cap': 'round', 'line-join': 'round' } as const;
	return [
		{
			id: `${id}-edge`,
			type: 'line',
			source,
			'source-layer': 'transportation',
			filter,
			layout,
			paint: { 'line-color': edgeColour, 'line-width': roadWidth(width + 1.6) }
		},
		{
			id,
			type: 'line',
			source,
			'source-layer': 'transportation',
			filter,
			layout,
			paint: { 'line-color': roadColour, 'line-width': roadWidth(width) }
		}
	];
}

function roadWidth(widthAtZoom14: number): LineWidth {
	return [
		'interpolate',
		['exponential', 1.6],
		['zoom'],
		12,
		widthAtZoom14 * 0.45,
		14,
		widthAtZoom14,
		16,
		widthAtZoom14 * 2.6
	];
}
