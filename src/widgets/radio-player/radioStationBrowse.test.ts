import { RADIO_STATION_DEFINITIONS } from './radioStationCatalog';
import {
  canSelectProbedRadioStation,
  filterRadioStationsByGenre,
  filterRadioStationsBySearch,
  groupRadioStationsByGenre,
  isRadioStationInGenreFilter,
  listAvailableRadioStations,
  listBrowsableRadioStations,
  listRadioStationGenreFilters,
  listUnreachableRadioStations,
  listUnreachableRadioStationsFromAvailability,
} from './radioStationBrowse';
import { parseHumanFriendlySearchQuery } from '@molecules/humanFriendlySearch/parseHumanFriendlySearchQuery';

describe('radioStationBrowse', () => {
  test('groups available stations by genre in catalog order', () => {
    const available = RADIO_STATION_DEFINITIONS.map((definition) => definition.name);
    const groups = groupRadioStationsByGenre(RADIO_STATION_DEFINITIONS, available);

    expect(groups.length).toBeGreaterThan(0);
    expect(groups[0]?.genre.id).toBe('eclectic');
    expect(groups.some((group) => group.genre.id === 'jazz')).toBe(true);
  });

  test('omits stations that are not available', () => {
    const groups = groupRadioStationsByGenre(RADIO_STATION_DEFINITIONS, ['WBGO Jazz']);

    expect(groups).toEqual([
      expect.objectContaining({
        genre: expect.objectContaining({ id: 'jazz' }),
        stations: [expect.objectContaining({ name: 'WBGO Jazz' })],
      }),
    ]);
  });

  test('lists available stations alphabetically', () => {
    const available = ['WBGO Jazz', 'FIP', 'Radio Paradise'];
    const stations = listAvailableRadioStations(RADIO_STATION_DEFINITIONS, available);

    expect(stations.map((station) => station.name)).toEqual([
      'FIP',
      'Radio Paradise',
      'WBGO Jazz',
    ]);
  });

  test('lists genre filters for genres that have available stations', () => {
    const available = ['WBGO Jazz', 'FIP', 'Radio Paradise', 'My Jazz Stream'];
    const definitions = [
      ...RADIO_STATION_DEFINITIONS,
      {
        name: 'My Jazz Stream',
        url: 'https://example.com/jazz.mp3',
        genre: 'jazz' as const,
        regionFlag: '★',
        blurb: 'User-added jazz stream',
      },
    ];
    const filters = listRadioStationGenreFilters(definitions, available);

    expect(filters.map((filter) => filter.genre.id)).toEqual(['eclectic', 'jazz']);
    expect(filters.find((filter) => filter.genre.id === 'jazz')?.count).toBe(2);
  });

  test('filters stations by genre when a genre is selected', () => {
    const available = ['WBGO Jazz', 'FIP', 'Radio Paradise'];
    const stations = listAvailableRadioStations(RADIO_STATION_DEFINITIONS, available);
    const jazzOnly = filterRadioStationsByGenre(stations, 'jazz');

    expect(jazzOnly.map((station) => station.name)).toEqual(['WBGO Jazz']);
    expect(filterRadioStationsByGenre(stations, null)).toEqual(stations);
  });

  test('when the current station is hidden by a genre filter, the helper reports it as not visible', () => {
    const available = ['WBGO Jazz', 'FIP', 'Radio Paradise'];
    const stations = listAvailableRadioStations(RADIO_STATION_DEFINITIONS, available);

    expect(isRadioStationInGenreFilter(stations, 'FIP', 'jazz')).toBe(false);
    expect(isRadioStationInGenreFilter(stations, 'FIP', 'eclectic')).toBe(true);
    expect(isRadioStationInGenreFilter(stations, 'FIP', null)).toBe(true);
  });

  test('when a listener searches with a hashtag and words, stations match name blurb or genre', () => {
    const available = ['WBGO Jazz', 'FIP Groove', 'Radio Paradise'];
    const stations = listAvailableRadioStations(RADIO_STATION_DEFINITIONS, available);
    const query = parseHumanFriendlySearchQuery('#electronic groove');

    const matches = filterRadioStationsBySearch(stations, query).map((station) => station.name);

    expect(matches).toContain('FIP Groove');
    expect(matches).not.toContain('WBGO Jazz');
  });

  test('when initial probes fail, unreachable stations can still be listed for review', () => {
    const availability: Record<string, { name: string; url: string; status: 'unreachable' }> = {
      'WBGO Jazz': {
        name: 'WBGO Jazz',
        url: 'https://example.com/jazz.mp3',
        status: 'unreachable',
      },
    };

    const unreachable = listUnreachableRadioStationsFromAvailability(
      RADIO_STATION_DEFINITIONS,
      availability
    );

    expect(unreachable.map((station) => station.name)).toEqual(['WBGO Jazz']);
  });

  test('when a station is unreachable, clicking it still starts playback instead of waiting on probes', () => {
    expect(canSelectProbedRadioStation('unreachable', true)).toBe(true);
    expect(canSelectProbedRadioStation('unreachable', false)).toBe(true);
    expect(canSelectProbedRadioStation('pending', false)).toBe(true);
    expect(canSelectProbedRadioStation('available', false)).toBe(true);
  });

  test('when probes are still running, browsable stations include pending entries', () => {
    const availability = {
      'WBGO Jazz': {
        name: 'WBGO Jazz',
        url: 'https://example.com/jazz.mp3',
        status: 'pending' as const,
      },
      FIP: {
        name: 'FIP',
        url: 'https://example.com/fip.mp3',
        status: 'available' as const,
      },
    };

    const stations = listBrowsableRadioStations(RADIO_STATION_DEFINITIONS, availability).map(
      (station) => station.name
    );

    expect(stations).toEqual(expect.arrayContaining(['WBGO Jazz', 'FIP']));
  });
});
