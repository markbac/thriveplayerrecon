import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as rc from '../src/reconcile_core';
import * as excelIo from '../src/excel_io';
import * as settingsMod from '../src/settings';
import {
  REF_TODAY,
  born,
  THRIVE_HEADERS,
  createFaBuffer,
  createThriveBuffer,
  FaFixtureRow,
  ThriveFixtureRow,
} from './fixtures';

const PARITY_THRIVE_PLAYERS: ThriveFixtureRow[] = [
  ['Amy', 'Able', born(11, 2, 1), 'U11 White', 'Active', {}],
  ['Ben', 'Bold', born(11, 3, 1), 'U11 White', '', { 'WWFC photography policy': 'No' }],
  [
    'Cal',
    'Cole',
    born(12, 4, 1),
    'U12 Black',
    'Active',
    {
      'Has medical conditions': 'True',
      'Medical conditions': 'Asthma',
      Medicines: 'Inhaler',
      'WWFC code of conduct - youth players': '',
    },
  ],
  ['Samuel', 'Smith', born(11, 5, 5), 'U11 White', 'Active', {}],
  ['Teddy', 'Taylor', born(10, 4, 10), 'U10 Blue', 'Active', {}],
  ['Liam', 'Adamos Beswick', born(10, 6, 15), 'U10 Blue', 'Active', {}],
  ['Wilson', 'Oliver', born(11, 1, 20), 'U11 White', 'Active', {}],
  ['Harry', 'Walked', born(10, 2, 14), 'U10 Blue', 'Active', {}],
  ['Jack', 'Jones', born(11, 7, 12), 'U11 Black', 'Active', {}],
  ['noah', 'brown', { year: 1985, month: 5, day: 10 }, 'U12 Black', 'Active', {}],
  ['Eve', 'East', born(11, 6, 6), 'U11 White', 'Active', {}],
  ['Tia', 'Tiny', born(5, 7, 7), 'U05', '', {}],
  ['Mia', 'Moore', born(11, 4, 4), 'U11 White', 'Active', {}],
  ['Mia', 'Moore', born(11, 4, 4), 'U11 White', 'Active', {}],
  ['Pat', 'Able', born(11, 8, 1), 'U11 White', 'Active', {}],
];

const PARITY_FA_PLAYERS: FaFixtureRow[] = [
  ['Amy', 'Able', '1001', born(11, 2, 1), 'U11 White', 'Registered'],
  ['Ben', 'Bold', '1002', born(11, 3, 1), 'U11 White', 'Registered'],
  ['Cal', 'Cole', '1003', born(12, 4, 1), 'U12 Black', 'Registered'],
  ['Sam', 'Smith', '1004', born(11, 5, 5), 'U11 White', 'Registered'],
  ['Edward', 'Taylor', '1005', born(10, 4, 12), 'U10 Blue', 'Registered'],
  ['Liam', 'Beswick', '1006', born(10, 6, 15), 'U10 Blue', 'Registered'],
  ['Oliver', 'Wilson', '1007', born(11, 1, 20), 'U11 White', 'Registered'],
  ['Harry', 'Walker', '1008', born(10, 2, 14), 'U10 Blue', 'Registered'],
  ['Jack', 'Jones', '1009', born(11, 7, 12), 'U11 White', 'Registered'],
  ['Noah', 'Brown', '1010', { year: 1985, month: 5, day: 10 }, 'U12 Black', 'Registered'],
  ['Dan', 'Dee', '1011', born(12, 8, 8), 'U12 Black', 'Registered'],
  ['Zed', 'Zee', '1012', born(12, 6, 9), 'U12 Black', 'Cancelled'],
];

function fmtVal(v: unknown): unknown {
  if (rc.isLocalDate(v)) return rc.formatDate(v);
  return v;
}

describe('Parity with the recorded results of the retired Python engine (#15, #16, #17)', () => {
  it('matches parity/expected_parity.json (recorded from the Python engine) across all rows, teams, WhatsApp and reports', async () => {
    const expectedPath = path.resolve(__dirname, './parity/expected_parity.json');
    const expected = JSON.parse(fs.readFileSync(expectedPath, 'utf-8'));

    const faBuf = await createFaBuffer(PARITY_FA_PLAYERS);
    const thBuf = await createThriveBuffer(THRIVE_HEADERS, PARITY_THRIVE_PLAYERS);

    const faLoaded = await excelIo.load_fa(faBuf, 'fa.xlsx');
    const missing: Array<[string, string]> = [];
    const thLoaded = await excelIo.load_thrive(thBuf, 'thrive.xlsx', missing);
    expect(missing).toEqual([]);

    const res = rc.reconcile(
      faLoaded,
      thLoaded,
      { ...rc.DEFAULT_TEAM_MAP },
      rc.DEFAULT_FUZZY,
      REF_TODAY
    );

    const staff = [
      new rc.Staff('Alex Coach', 'Manager', ['U11 White'], '07700 900010', 'alex@example.com'),
      new rc.Staff(
        'Sam Helper',
        'Assistant manager',
        ['U11 White', 'U12 Black'],
        '07700 900011',
        ''
      ),
    ];
    rc.attach_staff(res, staff, { ...rc.DEFAULT_TEAM_MAP });

    const [npHeaders, npRows] = rc.not_paying_report(res, REF_TODAY);
    const [consHeaders, consRows, consChecked] = rc.consents_report(res, REF_TODAY);
    const [teamU11Headers, teamU11Rows] = rc.team_report(res, 'U11 White', true, REF_TODAY);

    const actual = {
      ref_today: '2026-11-11',
      club_prefix: res.club_prefix,
      counts: res.counts(),
      team_labels: rc.team_labels(res),
      staff_issues: res.staff_issues,
      rows: res.rows.map((r) => ({
        result: r.result,
        level: r.level,
        confidence: r.confidence,
        issue: r.issue,
        dq: r.dq,
        fan_id: r.fan_id,
        fa_name: r.fa_name,
        thrive_name: r.thrive_name,
        fa_dob: fmtVal(r.fa_dob),
        thrive_dob: fmtVal(r.thrive_dob),
        fa_teams: r.fa_teams,
        thrive_teams: r.thrive_teams,
        expected_fa_teams: r.expected_fa_teams,
        fa_status: r.fa_status,
        mandate: r.mandate,
        paying_status: rc.paying_status(r),
      })),
      not_paying: {
        headers: npHeaders,
        rows: npRows.map(([vals, src]) => [vals.map(fmtVal), src]),
      },
      consents: {
        headers: consHeaders,
        checked: consChecked,
        rows: consRows.map(([vals, src]) => [vals.map(fmtVal), src]),
      },
      team_u11_white: {
        headers: teamU11Headers,
        rows: teamU11Rows.map(([vals, src]) => [vals.map(fmtVal), src]),
        whatsapp_squad: rc.whatsapp_squad(res, 'U11 White', REF_TODAY),
        whatsapp_squad_list: rc.whatsapp_squad_list(res, 'U11 White', REF_TODAY, '10:42'),
        whatsapp_medical: rc.whatsapp_medical(res, 'U11 White', REF_TODAY),
      },
      whatsapp_not_paying_all: rc.whatsapp_not_paying(res, null, REF_TODAY),
      thrive_only: thriveOnlyParity(thLoaded),
    };

    expect(actual).toEqual(expected);
  });

  /** The same Thrive export reconciled with no FA report (mirrors thrive_only_parity in Python). */
  function thriveOnlyParity(thLoaded: rc.ThrivePlayer[]) {
    const res = rc.reconcile([], thLoaded, { ...rc.DEFAULT_TEAM_MAP }, rc.DEFAULT_FUZZY, REF_TODAY);
    const [, npRows] = rc.not_paying_report(res, REF_TODAY);
    const teams: Record<string, string[][]> = {};
    for (const [label, members] of Object.entries(res.teams)) {
      teams[label] = members.map(([src, row]) => [src, row.thrive_name]);
    }
    return {
      fa_checked: res.fa_checked,
      counts: res.counts(),
      team_labels: rc.team_labels(res),
      views: rc.RESULT_TABS.map(([t]) => rc.view_title(t, res)),
      rows: res.rows.map((r) => [
        r.result,
        r.level,
        r.issue,
        r.dq,
        r.thrive_name,
        r.thrive_teams,
        rc.paying_status(r),
      ]),
      teams,
      not_paying: npRows.map(([vals, src]) => [vals.map(fmtVal), src]),
      whatsapp_squad: rc.whatsapp_squad(res, 'U11 White', REF_TODAY),
      whatsapp_squad_list: rc.whatsapp_squad_list(res, 'U11 White', REF_TODAY, '10:42'),
    };
  }

  it('handles missing Thrive columns and unknown mandates identically to Python (#11, #15)', async () => {
    const faBuf = await createFaBuffer();
    const fullThBuf = await createThriveBuffer();
    expect(await excelIo.detect_kind(faBuf)).toBe('fa');
    expect(await excelIo.detect_kind(fullThBuf)).toBe('thrive');

    // Missing optional items: Active mandates + Medical
    const optionalHeaders = THRIVE_HEADERS.filter(
      (h) =>
        ![
          'Active mandates',
          'Has medical conditions',
          'Medical conditions',
          'Allergies',
          'Medicines',
        ].includes(h)
    );
    const missing: Array<[string, string]> = [];
    const thWithoutMandates = await excelIo.load_thrive(
      await createThriveBuffer(optionalHeaders),
      't.xlsx',
      missing
    );
    expect(missing.map(([item]) => item)).toEqual(['Active pre-authorisation', 'Medical']);
    expect(thWithoutMandates.every((p) => p.mandate === rc.MANDATE_UNKNOWN)).toBe(true);

    const res = rc.reconcile(
      await excelIo.load_fa(faBuf),
      thWithoutMandates,
      { ...rc.DEFAULT_TEAM_MAP },
      rc.DEFAULT_FUZZY,
      REF_TODAY
    );
    const [, npRows] = rc.not_paying_report(res, REF_TODAY);
    expect(npRows.map(([v]) => v[0])).toEqual(['Dan Dee']); // only FA-only player, no false unpaid rows

    // Missing essential columns: Teams, Date of birth
    const missingEssential = THRIVE_HEADERS.filter(
      (h) => h !== 'Teams' && h !== 'Date of birth'
    );
    await expect(
      excelIo.load_thrive(await createThriveBuffer(missingEssential), 't.xlsx')
    ).rejects.toThrow(/missing: Date of birth, Teams\./);

    // Missing First name and Last name reported once as Name
    const missingName = THRIVE_HEADERS.filter(
      (h) => h !== 'First name' && h !== 'Last name'
    );
    await expect(
      excelIo.load_thrive(await createThriveBuffer(missingName), 't.xlsx')
    ).rejects.toThrow(/missing: Name\./);
  });

  it('loads managers files from both Excel template and CSV layouts (#15)', async () => {
    const templateBuf = await excelIo.buildStaffTemplateBuffer();
    const staffFromTemplate = await excelIo.load_staff(templateBuf, 'Managers_template.xlsx');
    expect(staffFromTemplate.length).toBe(3);
    expect(staffFromTemplate[0].name).toBe('Alex Example');
    expect(staffFromTemplate[0].kind).toBe('manager');
    expect(staffFromTemplate[1].kind).toBe('assistant');

    const csvText = 'Team,Manager,Assistant manager\nU11 White,Jane Boss,"Tom Helper, Pat Two"\n';
    const csvBytes = new TextEncoder().encode(csvText);
    const staffFromCsv = await excelIo.load_staff(csvBytes, 'managers.csv');
    expect(staffFromCsv.map((s) => [s.name, s.kind, s.teams])).toEqual([
      ['Jane Boss', 'manager', ['U11 White']],
      ['Tom Helper', 'assistant', ['U11 White']],
      ['Pat Two', 'assistant', ['U11 White']],
    ]);
  });

  it('builds valid Excel exports (full workbook, team matchday sheet, zip, not paying, consents) (#23)', async () => {
    const faPlayers = await excelIo.load_fa(await createFaBuffer());
    const thPlayers = await excelIo.load_thrive(await createThriveBuffer());
    const res = rc.reconcile(
      faPlayers,
      thPlayers,
      { ...rc.DEFAULT_TEAM_MAP },
      rc.DEFAULT_FUZZY,
      REF_TODAY
    );

    const fullBytes = await excelIo.buildFullWorkbookBuffer(
      res,
      { ...rc.DEFAULT_TEAM_MAP },
      'fa.xlsx',
      'thrive.xlsx',
      true,
      REF_TODAY
    );
    const fullSheets = await excelIo.readWorkbookSheets(fullBytes, 'all.xlsx');
    expect(fullSheets.length).toBeGreaterThanOrEqual(14);

    // Team file without medical details omits Medical alert column
    const teamNoMed = await excelIo.buildTeamWorkbookBuffer(res, 'U12 Black', false, REF_TODAY);
    const teamSheets = await excelIo.readWorkbookSheets(teamNoMed, 'Team_U12_Black.xlsx');
    const matchdayHeaders = teamSheets[0][4];
    expect(matchdayHeaders).toContain('Player');
    expect(matchdayHeaders).not.toContain('Medical alert');

    // Zip of all teams
    const { zipBytes, files } = await excelIo.buildEachTeamZipBuffer(res, true, REF_TODAY);
    expect(zipBytes.byteLength).toBeGreaterThan(1000);
    expect(Object.keys(files)).toEqual([
      'Team_U05_Thrive.xlsx',
      'Team_U11_White.xlsx',
      'Team_U12_Black.xlsx',
    ]);
  });

  it('persists only settings in localStorage and supports settings export/import (#14, #22)', () => {
    const store = new Map<string, string>();
    const mockStorage: Storage = {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (k: string) => store.get(k) ?? null,
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      removeItem: (k: string) => {
        store.delete(k);
      },
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };
    const custom: settingsMod.AppSettings = {
      fuzzy: 0.75,
      medical: false,
      team_map: { 'U07 Eagles': 'Wilpshire Wanderers U7 Eagles', U04: null },
      team: 'U7 Eagles',
    };
    settingsMod.saveSettings(custom, mockStorage);
    const loaded = settingsMod.loadSettings(mockStorage);
    expect(loaded).toEqual(custom);

    const rawStored = mockStorage.getItem(settingsMod.STORAGE_KEY)!;
    expect(rawStored).not.toContain('Amy Able');
    expect(rawStored).not.toContain('1001');

    const exportedJson = settingsMod.serializeSettingsForExport(loaded);
    const reimported = settingsMod.parseImportedSettings(exportedJson);
    expect(reimported).toEqual(custom);
  });
});
