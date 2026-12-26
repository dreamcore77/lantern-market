# Lantern Market 3D verification

Build 0.9.0, 14 December 2026

## Game rules

All 45 Node tests passed. These include 19 foundation checks, 22 campaign checks and four camera checks. The eight-level quest test uses collision-resolved movement and gathers the required resources with encounters isolated. Separate tests check lethal pursuit in all maps and a surviving route through the first evening. These checks do not establish how difficult each level feels to new players.

## Camera and rendering

The camera tests sample positions and twelve headings across all eight layouts. They check that the camera stays clear of tall obstacle footprints, that walking follows camera heading, that diagonal speed is normalized and that warnings use relative bearings. The save test covers first-person mode, heading, tilt, a legacy run without camera data and invalid angles.

Chromium ran the game locally on Linux with software WebGL 2. Visual inspection included the third-person opening, first-person view, the lamp refuge, the worktable and the Watchtower area. A mouse drag changed the direction of view. Switching to first person and back before walking kept the level clock at zero.

## Browser coverage

All 36 Chromium integration checks passed with zero uncaught browser exceptions or failed HTTP resources. The browser integration script uses keyboard events, controlled approach positions and selected saved-state fixtures. It covers game menus, fullscreen, picking up and storing ingredients, the night market, Nori’s order, crafting, game over and chapter progression. The tests include selected state setups so the same scenarios can be repeated reliably.

## Limits

The game requires WebGL 2. Software graphics in this environment ran slowly. Frame rate on the target Windows laptop was not measured. The Windows batch launcher was reviewed on Linux. A desktop keyboard is needed for movement. Check performance with hardware acceleration, as well as comfort when using continuous mouse look, on the target computer. The game uses outdoor maps with level ground and solid building exteriors.

The archived 0.8 report covers the earlier overhead version.
