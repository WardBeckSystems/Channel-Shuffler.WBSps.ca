/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The face of the M468S Channel Shuffler (user, 2026-12-13: "we also need a channel shuffler. so N inputs can be
 * shuffled 1:1 or 1 to some or one to 2 or 1:1, so there needs to be a small matrix on the module for shuffling as
 * well"); the DSP in this repo's rust/ (wbs-m468s), run by the Audio Tap. Two modules wide: 16 × 16 keys need it.
 *
 *   the matrix   inputs down (rows), outputs across (columns): the router's own crosspoint key and lamp (WebRouter
 *                .wr-matrix-btn), lit = that output takes that input; its lamp red while the input has signal (if it
 *                glows it goes). A click turns the crosspoint on or off. Rows and columns past the flow's channels
 *                are dim. Two inputs on one output sum at the SUM LAW.
 *   PRESET       THRU, SWAP L/R, MONO (L+R to both), L>BOTH, R>BOTH, FILM>SMPTE, SMPTE>FILM: square lamp keys, lit
 *                while the matrix is that preset
 *   SUM LAW      -3 dB (1/√k, the power stays) · -6 dB (1/k, a correlated pair's level stays)
 *   IN           the red key: in / out (out: straight through)
 *
 * Every change cross-fades over one block (no click). Why a separate file: each module face has its own file. Used
 * by: index.ts.
 */

import type { InsertFace, Panel, PanelItem, Setting } from '../../src/modules/insert-rack';
import { keyName } from '../../src/modules/insert-kit';
import { racks } from '../../src/audio/engine/racks';

/** The width of the panel (two modules), its centre line. Why: 16 × 16 keys need two units (the user's "2 or 3"). */
const W = 2 * 55.49, C = W / 2;
/** The size of the matrix. Why: it must agree with MAX_CH in rust/src/lib.rs. */
const N = 16;
/** A level that counts as signal on a crosspoint's lamp, dBFS. Why: the router's crosspoints light from −60. */
const SIGNAL_DB = -60;

/** The preset keys: value (the DSP's index), legend lines, what it does. Why: the user's presets (2026-12-13). */
const PRESETS: [number, string[], string][] = [
  [0, ['THRU'], 'THRU: each output its own input (1:1)'],
  [1, ['SWAP', 'L/R'], 'SWAP L/R: output 1 takes input 2, output 2 input 1'],
  [2, ['MONO', 'L+R'], 'MONO: L+R on both outputs 1 and 2, at the SUM LAW'],
  [3, ['L>', 'BOTH'], 'L>BOTH: input 1 on outputs 1 and 2'],
  [4, ['R>', 'BOTH'], 'R>BOTH: input 2 on outputs 1 and 2'],
  [5, ['FILM>', 'SMPTE'], 'FILM>SMPTE: 5.1 in film order (L C R Ls Rs LFE) out in SMPTE order (L R C LFE Ls Rs)'],
  [6, ['SMPTE>', 'FILM'], 'SMPTE>FILM: 5.1 in SMPTE order (L R C LFE Ls Rs) out in film order (L C R Ls Rs LFE)'],
];
/** The pitch of the preset keys, mm. Why: seven keys across the two units. */
const PITCH = 15.3;

/** The M468S panel. Why: the faces are data (src/modules/insert-face.ts). */
const PANEL: Panel = {
  w: W, top: 196, bottom: 20,
  items: [
    { kind: 'html', key: 'grid', at: [C, 141], w: 104 },
    ...PRESETS.map(([v, legend, label], k): PanelItem => (
      { kind: 'push', key: 'preset', label, at: [C - 3 * PITCH + k * PITCH, 77], w: 13.4, d: 10, colour: 'white', value: v, square: true, legend })),
    { kind: 'text', at: [C, 67.5], s: 'PRESET' },
    { kind: 'push', key: 'law_db', label: 'SUM LAW -3 dB: two inputs on one output each at 1/√2 (the power stays)', at: [16, 52], w: 13.4, d: 9, colour: 'white', value: 3, square: true, legend: ['-3 dB'] },
    { kind: 'push', key: 'law_db', label: 'SUM LAW -6 dB: two inputs on one output each at 1/2 (a correlated pair keeps its level)', at: [31.3, 52], w: 13.4, d: 9, colour: 'white', value: 6, square: true, legend: ['-6 dB'] },
    { kind: 'text', at: [23.65, 43], s: 'SUM LAW' },
    { kind: 'led', label: 'IN', at: [C + 30, 58], colour: 'red', meter: 'lamp' },
    { kind: 'wire', from: [C + 30, 58], to: [C + 30, 46] },
    { kind: 'push', key: 'insert', label: 'IN (lit: shuffled)', at: [C + 30, 46], d: 9, colour: 'red' },
    // its short name letter over letter beside the key (user, 2026-12-13: every on key named as the M466's EQ / INS)
    keyName('SHUF', [C + 30, 46]),
  ],
};

/** Gives the inputs of each output, from the settings. Why: `route` is 16 lists of inputs (from 1). */
const routeOf = (s: Record<string, Setting>): number[][] => {
  const r = s.route as unknown;
  return Array.from({ length: N }, (_, o) => (Array.isArray(r) && Array.isArray(r[o]) ? (r[o] as number[]) : [o + 1]));
};

/** Draws the matrix: silk numbers and 16 × 16 crosspoint keys. Why: the html part of the panel. */
function gridHtml(id: string, s: Record<string, Setting>): string {
  const route = routeOf(s);
  const ch = Math.max(0, Math.min(N, Math.round(+(s.ch ?? 0))));
  const off = (k: number) => ch > 0 && k > ch; // past the flow's channels
  const silk = (k: number, axis: string) => `<span class="msh-silk${off(k) ? ' msh-off' : ''}" aria-hidden="true">${k}</span>${axis}`;
  const head = `<span class="msh-corner" aria-hidden="true">IN\\OUT</span>${Array.from({ length: N }, (_, o) => silk(o + 1, '')).join('')}`;
  const rows = Array.from({ length: N }, (_, i) => silk(i + 1, '') + Array.from({ length: N }, (_, o) => {
    const on = route[o]!.includes(i + 1);
    const na = off(i + 1) || off(o + 1);
    const what = `IN ${i + 1} > OUT ${o + 1}`;
    return `<button type="button" class="wr-matrix-btn msh-xp${on ? ' connected' : ''}${na ? ' wr-na' : ''}" data-ir-mod="${id}" data-ir-key="xp" data-ir-kind="choice" data-ir-val="${i + 1},${o + 1}" data-msh-in="${i + 1}" aria-pressed="${on}" aria-label="${what}" title="${what}: ${on ? 'on (click: off)' : 'off (click: on)'}"><span class="wr-matrix-led"></span></button>`;
  }).join('')).join('');
  return `<div class="msh-grid" role="grid" aria-label="crosspoints: inputs down, outputs across">${head}${rows}</div>`;
}

/** Makes an M468S face with id `id`. Why: index.ts puts five in the rack (ten units). */
export function m468s(id: string): InsertFace {
  return {
    id, label: 'CHANNEL SHUFFLER', groups: [], panel: PANEL, units: 2,
    html: (s: Record<string, Setting>) => ({ grid: gridHtml(id, s) }),
    // Each frame the meters change: the lamp of a lit crosspoint goes red while its input has signal.
    draw: (mod) => {
      const db = racks.live(id)?.in_dbfs ?? [];
      mod.querySelectorAll<HTMLElement>('.msh-xp.connected').forEach((b) => {
        const sig = (db[+b.dataset.mshIn! - 1] ?? -120) > SIGNAL_DB;
        if (b.classList.contains('wr-signal') !== sig) b.classList.toggle('wr-signal', sig);
      });
    },
  };
}
