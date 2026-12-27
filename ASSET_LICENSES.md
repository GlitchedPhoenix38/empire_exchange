# Asset register

| Location | Source | Use |
|---|---|---|
| references/world, references/characters-and-assets, references/interface | 24 Google Flow concept images supplied by the project owner, 20 December 2026 | Visual references only. Original WebP bytes retained. See gallery for source filenames. |

No third-party redistribution license is inferred from inclusion here. Keep references out of the shipping bundle. Record source URL or author, license, changes and attribution obligations for new runtime art, fonts, models and sounds. Check production dependency licenses and retain required notices before submission.

## V0.1 runtime

The room, character, charts, icon shapes and materials are authored in source for Empire Exchange. Three.js 0.180.0 is distributed under the MIT license. [Three.js license](public/three-license.txt) ships with the production build. No external art, sound or fonts are fetched during gameplay.

## V0.8 effects

The button sound is an original, short, filtered noise burst generated in src/preferences.ts. No samples or music are bundled.

## Office planning

The V2.0 floor markings and V2.1 planter are original Three.js geometry built in src/office.ts using existing procedural materials and plant shapes. The rendered game uses no pixels from the concept gallery.

## V2.2 · Starter suite

The workstation, server and cabinet are original Three.js geometry in src/office.ts. The screen reuses the in-game stock chart. The catalog icons are original inline SVG paths in index.html. No external models, textures, fonts or sounds were added.

## V2.3 · Team

The three portrait designs in src/team.ts are original inline vector artwork. The seated employee uses original batched Three.js geometry in src/office.ts and shares the candidate palette. No reference image, additional third-party asset, music or voice is bundled.

## V2.4 · Employee animation

The articulated colleague, chair, mouse, keys and procedural motion are original source work in src/office.ts and src/staffMotion.ts. No external artwork, animation data or audio added.

## V2.7 · Room details

The network bays, rugs and harbor window are original procedural geometry in src/office.ts. No new runtime dependencies, external assets or sound.

## V2.8 · Headquarters finishes

The tier palettes, procedural rugs, curtains, molding and brass pins are authored for this project in src/headquarters.ts and src/office.ts. No external textures, audio or models.

## V2.9 browser icon

public/favicon.svg is an original geometric exchange-arrow icon authored for this project. It is a relative-path browser icon, not an imported image, and does not change the scene or portal cover.
