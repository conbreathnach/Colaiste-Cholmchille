# Coláiste Cholmcille, Indreabhán: 3D model and website

## Files

- **`index.html`** is the interactive website: one self-contained page. This repository serves it with GitHub Pages; you can also download it and open it in a browser. On the website everything comes with the page; opened from disk it takes the 3D library (three.js) from a public server, so that way it needs an internet connection.
  - The site adjusts its resolution to keep moving smoothly. If it still feels slow, open **View > Graphics** and choose **Smooth**. Choose **Sharp** for full resolution on a fast computer.
- **The 3D model** (glTF 2.0, for Blender, Windows 3D Viewer, macOS Preview and others) comes from the website's download button, as a zip of about 27 MB (88 MB unpacked).

## What's modelled

- **Every room on all three floors**: walls, door openings, windows, floors, ceilings and lights.
- **Over 170 doors**, 7 staircases and 2 lifts. Stairwells are open from floor to floor, with plastered soffits and strings under the flights.
- **The outside**, following the elevations: window pairs with timber panels, the hall's colonnade and clerestory, the glazed stair tower, and the metal-clad top floor with its butterfly roof.
- **The 1955 school house** in stone with a slate roof, and the refurbished 1990s/2013 special-needs wing.
- **Roofs and rainwater**:
  - white fascia and soffit boards with anthracite gutters on the pitched roofs, and gutters along the low edges of the metal mono-pitch roofs;
  - downpipes about every 11 m, set between the windows, each with an offset bend, wall clips, a shoe and a gully;
  - on the roofs: boiler flue terminals, soil vent pipes and extract cowls over the toilets, smoke vents along the sports hall ridge, roof access hatches with guardrails over the atrium stair and two fire stairs, the PV array and the rooflights;
  - where a stair core rises above a lower roof, its wall comes down to meet that roof, and the south wing's mono-pitch roof stops cleanly against the atrium stair core.
- **The site**: plaza, set-down lane, car park, ballcourt and pitch.
- **The real place around it**, from map data and satellite pictures:
  - about 2.4 km each way: the shape of the ground, the shore, streams and lakes, the R336 and the side roads with their names, the buildings where they stand, and the stone field walls. You can walk all of it;
  - beyond that, the land, sea and coast for about 50 km: Galway city, the Burren, the Cliffs of Moher, the Aran Islands and the Connemara mountains, in their true directions from the school.

### Fit-out (about 7,000 pieces, laid out to the Department of Education design guides)

- **Classrooms**: desks and chairs in rows or groups, an interactive display and whiteboard, a clock, a bookcase, notice boards, blinds, radiators under the windows, and bags, copies and water bottles on the desks.
- **Specialist rooms**:
  - **Science labs**: island benches with sinks and gas taps, a fume cupboard, an eyewash station, a chemical store and blackout blinds.
  - **Workshops**: benches with vices, a pillar drill, a bandsaw, lathes, dust extraction ducts, a brazing hearth and yellow safety zones.
  - **Art**: easels, drying racks, a plan chest and a kiln in a cage.
  - **Home economics**: cooking bays, each with a hood.
  - **Other rooms**: textiles, music, computers and the library.
- **Student lockers**: 105 two-compartment units of 300 mm in the seven rows drawn on the plans, along one side of the two wide corridors.
- **Toilets**, following SDG 02-06 and Technical Note TN02:
  - full-height cubicles with the doors resting ajar, an ambulant and an enlarged cubicle, and no urinals;
  - concealed cisterns, an open hand-wash area with percussion taps, mirrors and paper towels (no hand dryers);
  - accessible WCs with a contrasting seat, grab rails, a drop-down rail and a red alarm pull cord;
  - an assisted toilet and shower with a ceiling hoist and a changing bench.
- **PE**: the hall, with ceiling-hung basketball goals, a scoreboard and shot clocks, and a dividing net. Also changing rooms with showers, benches and hooks, a PE store and a fitness room.
- **Staff and admin**:
  - the reception counter with a lowered section for wheelchair users and a panic button;
  - the principal's office, the staff room and its kitchen, the first aid room, the copy room and the server racks.
- **Special-needs base**: a sensory room with a bubble tube and fibre optics, padded areas, quiet dens, workstations and a daily-living kitchen.
- **Plant rooms**: condensing boilers with flues, headers and pumps, the LV switch room, sectional water tanks with access hatches, hot-water cylinders and booster sets, and a riser cupboard off the link landing.
- **Safety and services**: lit EXIT signs, fire alarm call points and sounders, extinguishers, fire blankets, an AED, drinking-water fountains with bottle fillers, hand sanitisers, smoke detectors, emergency lights, CCTV and Wi-Fi points.
- **Signs**:
  - bilingual Irish/English signs on every room door (Official Languages Act);
  - floor numbers at the stairs and directories on the landings;
  - posters, lesson slides on the screens, and a timetable.
- **Grounds**, following the school's landscape plan (drawing 1020) and SDG 02-03:
  - herringbone block paving, brushed concrete paths with tactile paving, and kerbs;
  - the car park (35 spaces, two of them accessible), the set-down lane (nine spaces and one accessible, a charger at the ninth), two bike shelters and the footpath crossing at the old pedestrian gate, all measured from the approved site plan;
  - speed ramps, STOP lines and SCOIL / GO MALL road markings;
  - benches, picnic tables, litter and recycling bins, bollards and bike racks;
  - three flagpoles, the school sign, a notice board, a fingerpost and an assembly point;
  - Slí na Sláinte markers and orienteering posts;
  - trees, shrub beds, native hedges and a wildflower meadow planted as on the landscape plan;
  - a school garden with a polytunnel, raised beds, a weather station and a sundial;
  - a sensory garden for the special-needs base, a walled bin store, the sliding gate, and staked native trees (birch, rowan, Scots pine, alder).

## Getting around

- **Orbit** the whole site, or **Walk** through every room, round the grounds and out along the roads to the shore.
- **Drone** flies anywhere, out to the islands and mountains. It cannot pass through the school's walls.
- **Travel** takes you to a place from a list, and the label at the top shows where you are and how far from the school.
- On a phone, use the on-screen joystick and buttons.

## About the model

The model uses metres with Y pointing up. Ground-floor level (FFL 28.200 m OD) is at Y = 0, the first floor at 3.825 and the second floor at 7.65. The +Z axis points 10.6 degrees west of true north: the R336 runs along the north of the site, and Galway Bay lies to the south.

The main parts are named:

- `New_Build`, with these parts:
  - `New_Building_*`: the shell and finishes
  - `Fittings_G/F/S_*`: furniture and fittings, by floor
  - `Signs_G/F/S_*`: signs, notices and screens
  - `Doors_*`
  - `Light_Fittings`
  - `Lift_*_car`
- `Existing_Buildings_Refurbished`
- `New_Site_Works`, with these parts:
  - `Landscape_Hard_*`
  - `Site_Fittings_*`: street furniture and garden
  - `Site_Signs_*`
  - `Trees_New_Landscaping_*`
- `Common_Site`
- `Surroundings`: the land, roads and buildings within 2.4 km
- `Trees`
- `Terrain`
- `Cars`

## What it is based on

- Galway County Council planning file **22/302**, granted August 2022:
  - Healy Partners Architects' floor plans at 1:200, traced room by room for each floor;
  - the site plan at 1:500, the landscape plan (drawing 1020), elevations, sections and the planner's report.

  https://apps.galwaycoco.ie/ViewExternalDocuments/?RefNo=22302
- Department of Education school design guidance (https://www.gov.ie/en/publication/6a046-design-guidance/):
  - SDG 02-03 Post-Primary School Design Guide: https://assets.gov.ie/static/documents/sdg-02-03-post-primary-school-design-guide.pdf
  - SDG 02-04 Specialist Accommodation for Pupils with Special Educational Needs: https://assets.gov.ie/133140/317eda8c-abc8-4915-8da1-c9c336be82a9.pdf
  - SDG 02-06 Sanitary Facilities: https://assets.gov.ie/static/documents/sdg-02-06-sanitary-facilities.pdf
  - SDG 02-TN02 Sanitary Facilities: Amendments due to Part M 2022 and Changing Places Toilets: https://assets.gov.ie/270082/e97ffc93-237a-4bb5-a25e-fb433f53c034.pdf
- The surroundings:
  - roads, buildings, water and place names: map data © OpenStreetMap contributors (https://www.openstreetmap.org/copyright) and Microsoft, through the Overture Maps Foundation, under the Open Database License (ODbL). The files in `world/data` that come from it are available under the same licence;
  - land heights: Copernicus DEM GLO-30, © DLR/Airbus, provided under COPERNICUS by the European Union and ESA;
  - ground colours: contains modified Copernicus Sentinel data 2025.
- Built with three.js (MIT licence); typefaces IBM Plex Sans, IBM Plex Mono and Uncial Antiqua (SIL Open Font License, texts in `vendor/fonts`).
- eTenders contract notice 20-043 (GRETB, estimated €12m ex VAT, 22-month contract).
- The school's video "An scoil nua": https://youtu.be/oQEZoQRiLYI
- News coverage from the Connacht Tribune, Galway Bay FM and Galway Daily.

Walls and rooms follow the drawings to within about half a metre. The fit-out follows the design guides' requirements for each room type; the exact layout, furniture, colours, people and planting are illustrative. This is a visualisation, not a construction drawing.
