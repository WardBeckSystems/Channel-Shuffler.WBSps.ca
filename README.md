# Channel-Shuffler.WBSps.ca

The **M468S Channel Shuffler** of the Ward-Beck XTM (PROCESSING → SHUFFLER, beside TRIM): one flow in, 1 … 16 channels
(as many as its source has), and the same number out; every output takes the inputs its column of a small crosspoint
matrix picks. As an insert on any flow in the Audio Tap. Two modules wide, five in a bucket of ten. New in 2026|59
(user, 2026-12-13, at the TRIM bucket: "we also need a channel shuffler. so N inputs can be shuffled 1:1 or 1 to some or
one to 2 or 1:1, so there needs to be a small matrix on the module for shuffling as well"), numbered in the M468
family (8 Way Relay Switcher, M468AN Routing Switcher).

Purpose on a job: put a feed's channels in the right order, swap left and right, fold a stereo pair to mono, send one
microphone to both sides, turn 5.1 between film and SMPTE order, silence a channel, without leaving the Tap.

| Control | |
|---|---|
| matrix | 16 inputs down × 16 outputs across, the router's own crosspoint key and lamp: lit = that output takes that input, its lamp red while the input has signal. A click turns it on or off. Rows and columns past the flow's channels are dim |
| PRESET | THRU · SWAP L/R · MONO (L+R to both) · L>BOTH · R>BOTH · FILM>SMPTE · SMPTE>FILM: square lamp keys, lit while the matrix is that preset |
| SUM LAW | −3 dB (each of k inputs at 1/√k: the power stays) · −6 dB (1/k: a correlated pair keeps its level) |
| IN | in / out (out: straight through) |

What it does with each output:

- one input: that input, sample for sample (1:1, swaps, reorders, one input to many outputs);
- no input: silence;
- two or more inputs: their sum at the SUM LAW (an input the flow does not have adds nothing and takes no share).

5.1 orders: film is L C R Ls Rs LFE, SMPTE is L R C LFE Ls Rs. FILM>SMPTE takes film order in and gives SMPTE order
out; SMPTE>FILM the other way; the two undo each other. The channels a preset does not name stay 1:1.

A change of the matrix, a preset, the law or IN never clicks: the gains cross-fade from the old matrix to the new one
in a straight line over one block (at least 32 samples), and end exact. Output flow `<source>.Shuffled`.

## Files

| Path | |
|---|---|
| [rust/src/lib.rs](rust/src/lib.rs) | `wbs-m468s`: the DSP (`Shuffler`: process, settings, set, meters) and its known-answer tests |
| [web/M468S.ts](web/M468S.ts) | the face, as data for the XTM's `src/modules/insert-rack.ts` |
| [web/index.ts](web/index.ts) | the bucket of five (`SHUFFLER_FACES`, `ShufflerView`) |
| [web/shuffler.css](web/shuffler.css) | the matrix, scaled to the panel |

[Ward-Beck-Plugin-Core](https://github.com/WardBeckSystems/Ward-Beck-Plugin-Core) `inserts` wraps the crate as the
insert `M468S` (the same DSP in the Tap's buckets and in the XTM's WebAssembly); the
[Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap) runs it (`apps/racks`, `/api/racks`),
where this repo is also mounted at `modules/Channel-Shuffler.WBSps.ca`.

Test procedure and link check: [TEST.md](TEST.md).

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
