# Prefab check (helper "props")

Contact sheets: `node tools/prefabsheet.cjs out/test.html out/sheets/s '{"cell":260,"cols":2,"rows":12,"sort":"count"}'`.
Before: 334 684 prop triangles; propprop 4 (boiler x kitchenRun 2, fume cupboard x lab bench 1, ...); propwall basketball goal 2, radiator 2.

## Faults found, most seen first
(unitBox, unitCyl, cubWall etc. are scaled building blocks: left as they are. People, cars, trees: helper "actors".)

### A. Classroom / corridor (hundreds of copies)
- chair (432): flat square plates for seat and back, stick legs without feet: shape the shell (curved, rounded), back posts, floor glides.
- copies (211): two slabs and a tilted block: stack of copybooks and a textbook with spine and page edge.
- smoke (192): plain hexagon puck: base, chamber slots, LED.
- stool (183): square-section stick legs, no feet, thin ring.
- bag (160): two boxes: rounded school bag with front pocket, straps, top handle.
- desk1 (144), desk2 (61): sharp plate top, no feet, no edge band: rounded top, tube legs with feet, book shelf/hook.
- locker (130): doors read as one red slab: door gaps, louvres, lock, number plate, top.
- pencilCase (126): black brick: rounded pouch with zip.
- monitor (109): thick slab, no bezel, keyboard is a plain slab: thin panel, neck, keys, mouse.
- radiator (109): flat slab with stripes: convector panels, top grille, valves and pipes to the floor, brackets.
- swivel (106): block seat and back, stick base: rounded cushions, castors, gas column.
- wifi, speaker, emLight, cctvDome (ceiling): plain squares.
- pinboard (86), wboard (38): pinboard empty (no papers); whiteboard pens are specks, no eraser.
- bottle (82), mug: no cap shape / no handle.
- shelving (63): fine, boxes float 0 mm (rest on shelves) – add labels.
- table (41): sharp plate, stick legs.
### B. Toilets, services
- wc/wcUA (28+14): pan is a box plus a flat ball, seat a solid square plate: oval pan, open ring seat, lid.
- basin/basinUA (20+12): bowl drawn as a disc on top, tap has no spout outlet: real recessed-looking bowl, lever tap, trap/waste.
- soapDisp, towelDisp, rollHolder, sanBin: boxes.
- grabRail, dropRail: square rods.
- showerKit, levelShower: head floats beside riser (no arm), no hose.
- hooks, changingBench: hooks are straight pins.
- clock (18): 12 numerals missing, only 4 ticks.
- wasteBin (18): plain cylinder.
- extinguishers (16): no labels, hose floats, no nozzle/pin, stand reads as a red box.
- callPoint: no glass/press symbol; sounder: no base; fireBlanket: no tabs; exit sign box fine (sign quads).
### C. Labs, practical rooms, staff
- labBench, labIsland: no handles; gas taps are pegs. labSink: fine shape, tap thin.
- cupboard, lowCupboard, filing, staffLocker, coshh, labFridge: handles/plinths missing.
- tdesk, receptionDesk: flat, acceptable; add handles.
- wheel, kiln, lathe, metalLathe, sander, bandsaw, pillarDrill, sewing: block shapes, no handwheels, guards, chuck.
- fumeCupboard: no sash handle, services. hearth ok.
- kitchenBay/Run/Unit: no handles, tap without spout tip. fridge, washer, dishwasher, microwave, kettle, boiler, printer, copier: plain boxes.
- servery, drinksFridge(Body) (glass front shows nothing: bottles are inside the body), glassCab, trophyCab (opaque "glass": contents invisible).
### D. PE, music, library, SEN
- guitar (two lumps), piano (no lid/pedals), drumkit (no rims/stands), keyboard, musicStand.
- treadmill, exBike (no pedals/crank), rower, crossTrainer, weightBench.
- ballCage fine; bballGoal net is a solid white tube; goal5 net a solid slab; tableTennis (folded) lacks white lines and net.
- globe (blob continent), beanbag (two balls), sofa/armchair (hard boxes), wheelchair (no spokes, footplates, push rims), quietDen.
### E. Outdoors
- parkBench fine; picnic fine; litterBin: aperture reads as a lump; bins3 ok; eurobin ok; bollard fine.
- flagpole, signpost (no finger boards: they are sign quads), shed (roof floats 22 cm over walls), pergola planting as balls,
  waterFeature, weatherStation, scooterRack, evBay (wheel stop), polytunnel ok, cctvCam (bracket detached).

## Done
Three batches, about 80 prefabs remodelled (A, B, and most of C to E). New PGeo builders in 52-props.js: `loft`, `prism`,
`slab`, `lathe`, `holed`, `pipe`, `disc`.

Checks: prop triangles 334 684 -> 426 962 (limit 430 000); corridor walk main pass 374k -> 384k, draw calls unchanged
(132 overview, 150 walk); propprop and propwall output identical to before; export + validate 0 errors; smoke log count 0.

Moved by more than 1.2 cm (nothing rests on any of these): drinksFridge lit panel now at x 0.13 (inside the chiller, was 0.6);
basin tap top 1.00 (was 1.04); basinUA trap to y 0.70; towelDisp hanging towel to y -0.035; copies 2 cm high (was 3.2);
grab rail wall flanges 2 cm larger; fire blanket pull tapes to y -0.07; sewing machine spool to y 0.33; sander table +1.5 cm.

## Left
- Still plain: ceiling wifi, speaker, emergency light; pinboard has no papers (would cost 5k triangles); kitchen units,
  fridge, washer, microwave, printer, copier, servery, reception desk, treadmill, rower, cross-trainer, keyboard,
  quiet den, easel, hearth, kiln, cctvCam, scooter rack, evBay, pergola planting.
- Triangle headroom is only 3k: any further detail on a much-placed prefab needs a saving elsewhere.
