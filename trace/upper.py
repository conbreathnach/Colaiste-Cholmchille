# FIRST FLOOR (FFL 32.025 = 3.825), SECOND FLOOR (35.850 = 7.65), SEN wing first floor (31.110 = 2.91)
# foot: (x0, x1, z0, z1, top)    spaces: (code, name, type, x0, x1, z0, z1, floor offset)
F_FOOT = [
    (-0.45, 8.10, -48.00, 0.20, 7.98, 'mono_east'),     # east wing (walls to 5 cm under the roof's surface)
    (8.10, 10.25, -47.30, -39.70, 7.70, 'edge'),    # corridor, its south end stands back as on the ground floor
    (8.10, 8.20, -48.00, -47.30, 7.70, 'edge'), (10.05, 10.25, -48.00, -47.30, 7.70, 'edge'),
    (10.25, 14.75, -48.00, -39.70, 7.70, 'edge'),   # fire stairs 2
    (8.10, 13.10, -39.70, -13.10, 7.92, 'edge'), (13.10, 14.75, -39.70, -29.20, 7.92, 'edge'),     # corridor, stores (printed 36.200 at the high side of this roof)
    (8.10, 13.10, -13.10, -4.20, 7.55, 'band'), (13.10, 14.75, -12.85, -4.20, 7.55, 'band'),       # fire stairs 1: white band along the edge (52-newroofs.js)
    (14.05, 39.80, -49.60, -48.00, 8.05, 'mono_south'), (14.30, 39.60, -48.00, -41.00, 8.05, 'mono_south'),  # south wing classrooms
    (14.30, 39.60, -41.00, -29.20, 7.92, 'edge'),   # corridor + toilets / fitness / DCC
    (13.10, 39.60, -29.20, -12.85, 9.63, 'hall'),   # hall void
    (39.35, 43.10, -48.00, -40.00, 8.20, 'flat'),  # atrium stair east half (from the outer face of R.107's wall)
    (39.20, 43.10, -40.00, -28.90, 7.92, 'edge'),   # science prep
    (43.10, 47.60, -48.00, -28.90, 7.70, 'edge'),
    (39.20, 47.60, -28.90, -14.00, 7.55, 'band'),   # atrium
    (47.00, 71.35, -48.00, -37.10, 7.70, 'edge'),  # three storey wing (SF above part of it)
    (67.20, 71.35, -48.00, -39.75, 8.20, 'flat'),  # fire stairs 3 core: raised like the atrium stair for headroom
    (47.00, 67.25, -37.10, -28.80, 7.70, 'edge'),
    (39.35, 71.35, -48.00, -46.45, 8.20, 'flat'), (43.10, 67.25, -30.05, -28.80, 8.20, 'flat'),     # raised terraces in front of the second floor's glass (sections)
]
F_SPACES = [
    ('R.111k', 'Ceramics and kiln area', 'art', 0.05, 7.65, -47.45, -44.35, 0),   # open to the art room (plan)
    ('R.111', 'Art room', 'art', 0.05, 7.65, -44.35, -31.85, 0),
    ('R.112', 'Home economics', 'homeec', 0.05, 7.65, -31.50, -15.95, 0),
    ('R.113', 'General classroom', 'classroom', 0.05, 7.65, -15.65, -8.05, 0),
    ('R.114', 'General classroom', 'classroom', 0.05, 7.65, -7.70, -0.10, 0),
    ('R.132', 'Corridor', 'corridor', 7.95, 10.25, -47.05, -4.60, 0),
    ('R.110', 'Fire stairs 2', 'stair', 10.55, 14.20, -47.40, -39.85, 0),
    ('R.131', 'Corridor', 'corridor', 14.55, 38.20, -41.00, -37.15, 0),
    ('R.131e', 'Corridor', 'corridor', 10.25, 14.55, -39.55, -37.15, 0),     # past the end wall of the fire stairs
    ('R.131w', 'Corridor', 'corridor', 38.20, 39.60, -39.55, -37.15, 0),     # past the hoist cupboard
    ('R.131h', 'Hoist cupboard', 'store', 38.45, 39.25, -41.10, -39.80, 0),
    ('R.109', 'Textiles', 'textiles', 14.55, 26.10, -49.10, -41.35, 0),
    ('R.108', 'General classroom', 'classroom', 26.40, 33.95, -49.10, -41.35, 0),
    ('R.107', 'Small classroom', 'classroom', 34.30, 39.25, -49.10, -41.35, 0),
    ('R.119', 'Girls toilets', 'wc', 10.55, 13.15, -36.85, -29.20, 0),
    ('R.119b', 'Girls toilets', 'wc', 13.15, 14.30, -32.70, -29.20, 0),     # behind the accessible WC
    ('R.120', 'Accessible WC', 'wc', 13.45, 15.30, -35.85, -33.30, 0),
    ('R.120l', 'Lobby', 'corridor', 13.45, 15.30, -37.15, -36.15, 0),        # recess in front of its door
    ('R.121', 'Boys toilets', 'wc', 15.60, 18.20, -36.85, -29.20, 0),        # then a double wall with a duct up to x 19.10
    ('R.121b', 'Boys toilets', 'wc', 14.50, 15.60, -32.70, -29.20, 0),
    ('R.122', 'Fitness suite', 'fitness', 19.10, 32.05, -36.85, -29.20, 0),
    ('R.123', 'DCC room', 'office', 32.85, 35.90, -36.85, -34.00, 0),
    ('R.124', 'Staff WC', 'wc', 32.85, 35.20, -33.75, -30.45, 0),
    ('R.124l', 'Staff WC lobby', 'wc', 35.20, 35.90, -33.75, -32.65, 0),
    ('R.124w', 'Staff WC cubicle', 'wc', 32.85, 35.20, -30.30, -29.20, 0),
    ('R.125', 'Staff WC', 'wc', 35.45, 37.90, -32.40, -30.45, 0),
    ('R.125w', 'Staff WC cubicle', 'wc', 35.45, 37.90, -30.30, -29.20, 0),
    ('R.125l', 'Lobby', 'corridor', 36.15, 37.90, -37.15, -32.65, 0),        # recess off the corridor: staff WCs and science prep
    ('R.126', 'Science prep', 'prep', 38.15, 43.20, -34.10, -29.20, 0),
    ('R.126b', 'Science prep', 'prep', 39.90, 43.20, -36.85, -34.10, 0),
    ('R.127', 'Science lab', 'lab', 43.45, 54.95, -36.85, -29.20, 0),
    ('R.127s', 'Chemical store', 'store', 38.15, 39.65, -36.85, -34.35, 0),   # a closet in the corner of the prep room (plan)
    ('R.128', 'Science lab', 'lab', 55.25, 66.75, -36.85, -29.20, 0),
    ('R.118', 'Pastoral office', 'office', 10.55, 13.00, -28.95, -24.65, 0),
    ('R.117', 'Art room storage', 'store', 10.55, 13.00, -24.35, -17.45, 0),
    ('R.116', 'General storage', 'store', 10.55, 13.00, -17.15, -13.25, 0),
    ('R.132l', 'Stair lobby', 'corridor', 10.55, 14.30, -13.00, -10.55, 0),
    ('R.015', 'Fire stairs 1', 'stair', 10.55, 14.30, -10.55, -4.60, 0),
    ('V.HALL', 'Hall (open to below)', 'void', 13.30, 39.25, -28.90, -13.30, 0),
    ('V.ATR', 'Atrium (open to below)', 'void', 39.60, 47.20, -28.90, -14.40, 0),
    ('R.106', 'Atrium stairs', 'stair', 39.60, 45.00, -47.55, -39.75, 0),
    ('LIFT', 'Lift', 'lift', 45.30, 47.05, -44.90, -43.00, 0),
    ('R.130', 'Corridor', 'corridor', 45.00, 67.20, -39.50, -37.15, 0),
    ('R.130e', 'Landing', 'corridor', 39.60, 45.00, -39.50, -37.15, 0),
    ('R.130l', 'Lift lobby', 'corridor', 45.30, 47.15, -42.65, -39.75, 0),
    ('R.103', "Vice principal's office", 'office', 47.35, 51.05, -47.55, -43.40, 0),
    ('R.104', 'Store', 'store', 47.35, 49.15, -43.15, -39.75, 0),
    ('R.103l', 'Lobby', 'corridor', 49.40, 51.05, -43.15, -39.50, 0),
    ('R.102', 'Art room', 'art', 51.25, 63.65, -47.55, -39.75, 0),
    ('R.102k', 'Ceramics and kiln area', 'art', 63.65, 66.75, -47.55, -39.75, 0),
    ('R.101', 'Fire stairs 3', 'stair', 67.20, 70.85, -47.65, -39.75, 0),
    ('R.133', 'Lobby', 'corridor', 67.20, 71.00, -39.50, -37.10, 0),
]
# Rooms whose inner partitions were corrected to the plan while the outside stays as it was: their windows keep the
# layout of this stretch of outer wall ('x' or 'z' run in metres, or None) and of this room type
WIN_KEEP = {'R.127': ('x', 47.60, 53.55, 'lab'), 'R.102': ('x', 51.25, 63.80, 'art'), 'R.102k': ('x', 64.00, 66.95, 'store'),
            'R.111k': ('z', -47.90, -44.55, 'store'), 'V.ATR': ('z', -29.00, -14.40, 'void'),
            'R.111': ('z', -44.35, -31.55, 'art'), 'R.112': ('z', -31.35, -15.85, 'homeec'),
            'R.107': ('x', 34.05, 39.35, 'classroom'), 'R.132': ('x', 8.10, 10.25, 'corridor'),
            'R.036': ('z', -12.95, -10.55, 'corridor'), 'R.020': ('z', -10.55, -4.60, 'stair'),
            'R.015': ('x', 14.50, 34.00, 'workshop'), 'R.008': ('x', 55.60, 66.85, 'graphics')}
# pieces of wall that stand inside a room: (x0, x1, z0, z1)
F_INNER = [
    (21.05, 21.30, -36.90, -34.75),      # fitness suite: stub between the entrance and the machines
    (34.55, 35.20, -32.65, -32.35),      # staff WC R.124: end of the lobby
    (43.40, 44.25, -33.45, -33.25), (55.20, 56.00, -33.40, -33.20),      # labs: end wall of the tall units
    (34.30, 35.15, -49.10, -48.35),      # classroom R.107: boxed shaft of the boiler flues in the corner
]
# glazed panels in internal walls: (x, z, width, axis, sill, head), heights above the floor;
# PANEL = the thin fixed panel drawn beside many room doors, as high as the door: made like a door leaf (assumed: same timber and vision glass);
# PANEL_E in the kept building, where the doors are higher
PANEL, PANEL_E = (0.0, 2.1, {'leaf': 1}), (0.0, 2.2, {'leaf': 1})
VIEWS = [
    (7.80, -43.15, 1.0, 'z', *PANEL), (7.80, -33.20, 0.9, 'z', *PANEL), (7.80, -28.62, 0.95, 'z', *PANEL), (7.80, -19.72, 0.95, 'z', *PANEL),
    (7.80, -10.24, 0.95, 'z', *PANEL), (7.80, -5.47, 0.95, 'z', *PANEL),
    (24.19, -41.2, 0.93, 'x', *PANEL), (31.78, -41.2, 0.95, 'x', *PANEL), (36.33, -41.2, 0.95, 'x', *PANEL), (20.62, -37.03, 0.85, 'x', *PANEL),
    (45.73, -39.63, 0.65, 'x', *PANEL), (52.16, -37.03, 0.93, 'x', *PANEL), (52.58, -39.63, 0.97, 'x', *PANEL), (62.46, -39.63, 0.98, 'x', *PANEL),
    (42.25, -39.63, 3.3, 'x', 0.05, 2.62),      # glazed screen between the atrium stairs and the corridor, up to its ceiling (2.70)
]
# door: (x, z, width, axis, kind[, floor level or None[, extras]]); extras 'hi' or {'hi': 1 hinged at the higher coordinate,
# 'sw': 1 / -1 the leaf opens towards the higher / lower coordinate (default: into the room), 'split': share of the first of two leaves,
# 'top': height of the top of a fanlight over the door (absolute)}
F_DOORS = [
    # east wing
    (7.80, -42.12, 1.05, 'z', 'single', None, 'hi'), (7.80, -34.15, 1.0, 'z', 'single'), (7.80, -29.62, 1.05, 'z', 'single'),
    (7.80, -18.75, 1.0, 'z', 'single', None, 'hi'), (7.80, -9.24, 1.05, 'z', 'single', None, 'hi'), (7.80, -6.45, 1.0, 'z', 'single'),
    (9.10, -31.65, 2.3, 'x', 'double'),
    # fire stairs 2 and 1: one and a half leaves off the corridor
    (10.4, -40.85, 1.55, 'z', 'double', None, {'split': 0.35}), (10.4, -11.93, 1.6, 'z', 'double', None, {'split': 0.62, 'sw': 1}),
    # south wing, hoist cupboard
    (23.22, -41.2, 1.0, 'x', 'single'), (32.76, -41.2, 1.0, 'x', 'single', None, 'hi'), (35.35, -41.2, 1.0, 'x', 'single'),
    (38.33, -40.17, 0.70, 'z', 'single', None, {'sw': -1}),     # hoist cupboard: the door opens in front of the lockers, not into them
    # toilets: open entrances, the accessible WC in a recess, an opening under a beam between the two halves
    (12.225, -37.03, 1.85, 'x', 'open'), (16.58, -37.03, 1.95, 'x', 'open'), (14.40, -31.95, 1.5, 'z', 'open'),
    (14.65, -36.0, 1.1, 'x', 'single', None, {'hi': 1, 'sw': -1}),
    (19.70, -37.03, 1.0, 'x', 'single'),              # fitness suite
    (35.20, -37.03, 1.0, 'x', 'single', None, 'hi'),   # DCC
    (36.02, -33.17, 0.9, 'z', 'single'), (37.35, -32.52, 0.95, 'x', 'single', None, 'hi'),      # staff WCs off the recess
    (33.40, -30.38, 0.9, 'x', 'single', None, {'sw': 1}), (37.35, -30.38, 0.8, 'x', 'single', None, {'hi': 1, 'sw': 1}),
    (38.02, -33.28, 1.05, 'z', 'single', None, 'hi'),   # science prep, off the same recess
    (43.32, -30.41, 1.05, 'z', 'single', None, {'hi': 1, 'sw': -1}),
    (39.15, -34.22, 1.0, 'x', 'single', None, {'hi': 1, 'sw': -1}),   # chemical store, off the prep room
    (53.15, -37.0, 1.0, 'x', 'single', None, 'hi'), (56.7, -37.0, 1.0, 'x', 'single', None, 'hi'), (64.3, -37.0, 1.0, 'x', 'single'),
    (55.1, -30.4, 1.0, 'z', 'single', None, {'hi': 1, 'sw': 1}),   # lab to lab
    (10.4, -27.92, 1.0, 'z', 'single'), (10.4, -18.10, 1.0, 'z', 'single', None, 'hi'), (10.4, -16.52, 1.0, 'z', 'single'),
    # atrium stairs (single doors at both ends of the glazed screen), lift lobby
    (40.10, -39.63, 1.0, 'x', 'single', None, {'top': 6.445}), (44.43, -39.63, 1.05, 'x', 'single', None, {'hi': 1, 'top': 6.445}),
    (46.55, -39.63, 1.0, 'x', 'single', None, {'hi': 1, 'sw': -1}), (45.15, -41.45, 1.3, 'z', 'open'), (46.15, -42.82, 1.15, 'x', 'lift'),
    # vice principal and store off the passage R.103l, art room
    (50.37, -43.28, 1.05, 'x', 'single', None, 'hi'), (49.28, -40.48, 1.0, 'z', 'single', None, 'hi'),
    (53.58, -39.63, 1.0, 'x', 'single', None, 'hi'), (61.47, -39.63, 1.0, 'x', 'single'),
    # doors across the corridor, held open
    (48.25, -38.325, 2.35, 'z', 'double'), (66.05, -38.325, 2.35, 'z', 'double'),
    (68.10, -39.6, 1.55, 'x', 'double', None, {'split': 0.65, 'sw': -1}),
]
# SEN wing first floor (existing, refurbished)
E_FOOT = [
    (71.35, 85.30, -45.95, -36.00, 6.00, 'sen'),
    (74.60, 85.30, -36.20, -26.70, 6.00, 'sen'), (74.60, 85.50, -26.70, -11.35, 6.00, 'sen'),     # as on the ground floor
    # link from the new first floor: high over the steps and the platform lift, then a low flat roof (edge at 33.70 m) to the old wall
    (67.25, 71.35, -37.10, -35.55, 7.70, 'edge'),
    (67.25, 74.60, -35.55, -33.70, 5.40, 'edge'), (71.35, 74.60, -36.00, -35.55, 5.40, 'edge'),
    (70.55, 74.60, -33.70, -30.50, 5.46, 'flat'),     # stair tower, coping at 34.13 m
]
E_FOOT_CIRC = [(70.55, -32.10, 1.60, 5.46, 0.35)]     # its round end, as on the ground floor
E_SPACES = [
    ('ER.111', 'General classroom', 'classroom', 71.80, 77.95, -45.65, -36.35, 0),
    ('ER.112', 'General classroom', 'classroom', 78.20, 84.90, -45.65, -36.35, 0),
    ('ER.110', 'Corridor', 'corridor', 75.10, 84.90, -36.05, -34.35, 0),
    ('ER.107', 'Stair landing', 'corridor', 73.35, 74.85, -33.35, -30.85, 0),
    ('ER.107v', 'Stairwell', 'stair', 70.55, 73.35, -33.35, -30.85, 0),
    ('R.133s', 'Steps to new first floor', 'ramp', 67.35, 71.00, -37.10, -35.65, 0),     # steps and, beside them, the platform lift
    ('R.133l', 'Landing', 'corridor', 67.30, 71.00, -35.45, -34.05, 0),
    ('R.133c', 'Passage', 'corridor', 71.00, 74.75, -35.60, -34.05, 0),
    ('ER.108', 'Office (HSCL)', 'office', 77.10, 79.85, -34.20, -30.90, 0),
    ('ER.109', 'Resource room', 'office', 80.10, 84.90, -34.05, -30.90, 0),
    ('ER.104', 'Lobby', 'corridor', 75.10, 80.00, -28.25, -26.45, 0),
    ('ER.104b', 'Passage', 'corridor', 75.10, 76.95, -34.35, -30.90, 0),
    ('ER.104c', 'Passage', 'corridor', 75.10, 76.50, -30.90, -28.25, 0),
    ('ERLIFT', 'Lift', 'lift', 76.85, 78.30, -30.55, -28.60, 0),
    ('ER.105', 'Store', 'store', 78.55, 80.00, -30.40, -28.40, 0),
    ('ER.106', 'Guidance office', 'office', 80.25, 84.90, -30.40, -26.45, 0),
    ('ER.103', 'Corridor', 'corridor', 75.05, 76.85, -26.15, -20.40, 0),
    ('ER.102', 'Small classroom', 'classroom', 77.10, 85.05, -26.15, -20.40, 0),
    ('ER.101', 'Multimedia room', 'media', 75.05, 85.05, -20.15, -11.85, 0),
]
E_SPACE_CIRC = [('ER.107v', 70.55, -32.10, 1.25)]
E_DOORS = [
    (75.97, -36.20, 0.8, 'x', 'single', None, {'sw': -1}), (79.08, -36.20, 0.8, 'x', 'single', None, {'sw': -1}),                # ER.111, ER.112
    (78.88, -34.27, 0.75, 'x', 'single', None, {'hi': 1, 'sw': 1}), (80.50, -34.20, 0.8, 'x', 'single', None, {'sw': 1}),         # ER.108, ER.109
    (76.02, -33.60, 1.75, 'x', 'double', None, {'sw': 1}), (77.35, -28.42, 0.85, 'x', 'lift'),                                    # corridor, held open; lift
    (79.57, -28.33, 0.75, 'x', 'single', None, {'hi': 1, 'sw': -1}), (80.12, -26.95, 0.9, 'z', 'single', None, {'hi': 1, 'sw': 1}),   # ER.105, ER.106
    (76.40, -26.30, 0.88, 'x', 'single', None, {'sw': -1}), (76.97, -22.25, 0.9, 'z', 'single', None, {'hi': 1, 'sw': 1}),        # ER.103, ER.102
    (76.08, -20.28, 0.85, 'x', 'single', None, {'sw': 1}),                                                                        # ER.101
    (68.20, -35.55, 1.70, 'x', 'open', None, {'head': 5.05}), (70.20, -35.55, 1.60, 'x', 'open', None, {'head': 5.05}),     # foot of the steps, platform lift
    (74.9, -34.83, 1.5, 'z', 'open', None, {'head': 5.05}), (75.0, -31.85, 0.8, 'z', 'single', None, {'sw': -1}),     # through the old outside wall; stair tower
]
# windows given one by one: (x, z, width, axis, sill, head, options), heights above the floor
E_VIEWS = [
    (73.975, -30.68, 1.25, 'x', 0.9, 2.05, {'kind': 'screen', 'style': 'sen'}),        # stair tower, over the outside door
    (75.0, -31.17, 0.55, 'z', 0.0, 2.2),                                              # beside its door to the corridor
    (76.62, -36.20, 0.45, 'x', *PANEL_E), (79.76, -36.20, 0.5, 'x', *PANEL_E),        # beside the doors of ER.111 and ER.112
    (78.27, -34.27, 0.5, 'x', *PANEL_E), (81.17, -34.20, 0.5, 'x', *PANEL_E),         # beside the doors of ER.108 and ER.109
    (77.02, -31.95, 1.95, 'z', 0.0, 2.2),                                             # ER.108 to the corridor
]
E_INNER = [(80.10, 81.65, -31.80, -30.90)]      # chimney of the boiler room in ER.109
# walls that stop below the ceiling: (thickness, foot, top, line of points)
E_LOW = [(0.35, 2.91, 4.93, [(69.225, -37.10), (69.225, -35.65)])]      # between the steps and the platform lift
# outside walls that are blank on the plan: (x0, x1, z0, z1)
E_BLANK = [(67.0, 71.4, -37.2, -33.6), (68.9, 74.7, -36.0, -30.4)]
F_BLANK = [(67.0, 67.4, -37.2, -28.5), (71.0, 71.4, -39.8, -37.0),
           (14.0, 14.1, -49.7, -47.9), (39.7, 39.9, -49.7, -47.9), (8.1, 8.3, -48.1, -44.0)]     # returns of the south wing, recess at the corridor's end
# SECOND FLOOR
# sheet fp-4 read with the shift 38 1 px (the lift shaft and the courtyard curve then lie on the ground floor sheet)
S_FOOT = [
    (43.10, 69.05, -46.45, -37.95, 11.17, 'butterfly'),
    (43.10, 67.20, -37.95, -30.05, 11.17, 'butterfly'),
]
# wall over the open half landing of the atrium stairs: it starts at the ceiling there (at floor height it would hang 1.6 m above the landing)
S_OVER = [(43.50, 45.00, -46.45, -46.20, 7.85)]
S_SPACES = [
    ('R.204', 'Atrium stairs', 'stair', 43.50, 45.00, -46.20, -40.80, 0),
    ('LIFT', 'Lift', 'lift', 45.30, 47.05, -44.90, -43.00, 0),
    ('R.204l', 'Lift lobby', 'corridor', 45.30, 47.15, -42.65, -40.80, 0),
    ('R.209', 'Riser cupboard', 'store', 47.45, 47.95, -42.75, -41.05, 0),     # beside the lift, opened from the library
    ('R.203', 'Library', 'library', 47.45, 58.90, -46.25, -43.00, 0),
    ('R.203b', 'Library', 'library', 48.10, 58.90, -43.00, -41.05, 0),
    ('R.202', 'Meditation room', 'meditation', 59.20, 66.80, -46.25, -41.05, 0),
    ('R.208', 'Corridor', 'corridor', 43.50, 67.05, -40.80, -38.40, 0),
    ('R.201', 'Fire stairs 3', 'stair', 67.20, 68.70, -46.10, -38.40, 0),
    ('R.205', 'General classroom', 'classroom', 43.50, 51.05, -38.10, -30.45, 0),
    ('R.206', 'General classroom', 'classroom', 51.30, 58.95, -38.10, -30.45, 0),
    ('R.207', 'General classroom', 'classroom', 59.15, 66.80, -38.10, -30.45, 0),
]
S_DOORS = [
    (46.15, -42.82, 1.15, 'x', 'lift'), (48.03, -41.90, 1.0, 'z', 'single', None, {'sw': 1}), (58.18, -40.92, 1.0, 'x', 'single', None, 'hi'),
    (59.97, -40.92, 1.0, 'x', 'single'), (50.30, -38.25, 1.0, 'x', 'single', None, 'hi'), (58.18, -38.25, 1.0, 'x', 'single', None, 'hi'),
    (59.97, -38.25, 1.0, 'x', 'single'), (45.15, -41.45, 1.3, 'z', 'open'),     # stairs, lift lobby and corridor end are one space
    (67.12, -39.17, 1.5, 'z', 'open'),     # end of the corridor: a piece of wall beside the last steps, then open to fire stairs 3
    (47.30, -39.60, 2.4, 'z', 'double', None, {'sw': 1}), (62.85, -39.60, 2.4, 'z', 'double', None, {'sw': -1}),     # cross-corridor doors, held open away from the lift and from fire stairs 3
]

# Stairs: flights (x0,x1,z0,z1, axis, dir, y0, y1, risers[, open side: -1 = the low one, 1 = the high one, 2 = both[, underside of a wall over the open side]])
# ascend along axis*dir; landings (x0,x1,z0,z1,y) or ('c',cx,cz,r,y) = half a disc towards -x; guards (x0,z0,x1,z1,y) = balustrade along the open edge
# of a landing, from post to post, 5 cm inside the edge; walls (x0,x1,z0,z1, y0, top at the low end, top at the high end) under a flight or beside a sunken
# one; bars (x0,z0,x1,z1,y) = rail in front of a place with little headroom; rails 'bars' or 'glass': 51-stairrails.js.
# On the plans the number of a riser stands on the step above it, so the last riser of a flight is the line before the landing.
F3 = 0.3045     # going of fire stairs 3
STAIRS = [
  dict(id='FS1', name='Fire stairs 1', rails='bars', flights=[(10.55, 12.10, -9.90, -6.50, 'z', 1, 0.0, 1.9125, 12, 1), (12.60, 14.20, -9.90, -6.50, 'z', -1, 1.9125, 3.825, 12, 2)],
       landings=[(10.55, 14.30, -10.70, -4.60, 0.0), (10.55, 14.20, -6.50, -4.80, 1.9125), (10.55, 14.20, -10.55, -10.15, 3.825), (12.60, 14.20, -10.15, -9.90, 3.825)],
       walls=[(12.02, 12.10, -9.90, -6.50, 0.0, -0.24, 1.51), (10.55, 12.02, -6.58, -6.50, 0.0, 1.51, 1.51)], bars=[(12.10, -7.35, 14.25, -7.35, 0.0)],
       guards=[(12.05, -6.45, 12.65, -6.45, 1.9125), (14.15, -6.45, 14.15, -4.85, 1.9125), (10.55, -4.85, 14.15, -4.85, 1.9125),      # towards the glass front as well
               (10.55, -10.20, 12.65, -10.20, 3.825), (12.65, -10.20, 12.65, -9.95, 3.825), (14.15, -10.55, 14.15, -9.95, 3.825)]),
  # plan: up on the east side, seven risers down on the west side to the lower exit level
  dict(id='FS2', name='Fire stairs 2', rails='bars', flights=[(12.70, 14.20, -44.65, -42.95, 'z', 1, -1.125, 0.0, 7, -1), (10.55, 12.20, -45.80, -42.65, 'z', -1, 0.0, 1.9125, 12, 1),
       (12.70, 14.20, -45.80, -42.65, 'z', 1, 1.9125, 3.825, 12, -1)],
       landings=[(10.55, 14.20, -42.40, -39.85, 0.0), (10.55, 12.20, -42.65, -42.40, 0.0), (12.70, 14.20, -42.95, -42.40, 0.0), (10.55, 14.20, -47.40, -44.60, -1.125), (12.20, 12.70, -44.60, -42.40, -1.125),
                 (10.55, 14.20, -47.40, -45.80, 1.9125), (10.55, 14.20, -42.40, -39.85, 3.825), (12.70, 14.20, -42.65, -42.40, 3.825)],
       walls=[(12.12, 12.20, -44.60, -42.65, -1.125, 1.02, -0.16), (12.70, 12.78, -44.60, -42.95, -1.125, -1.12, -0.18), (10.55, 12.12, -44.60, -44.52, -1.125, 0.85, 0.85)],
       guards=[(12.15, -42.35, 12.75, -42.35, 0.0), (12.15, -42.60, 12.15, -42.35, 0.0), (12.75, -42.90, 12.75, -42.35, 0.0), (12.15, -45.85, 12.75, -45.85, 1.9125),
               (10.55, -42.35, 12.75, -42.35, 3.825), (12.75, -42.60, 12.75, -42.35, 3.825)]),
  # two flights of 1.5 m, one step out of line, with an open well between them down to the lower entrance level
  dict(id='ATR', name='Atrium stairs', rails='glass', flights=[(43.50, 45.00, -44.25, -42.45, 'z', 1, -1.125, 0.0, 7, -1), (39.60, 41.10, -45.80, -42.45, 'z', -1, 0.0, 1.9125, 12, 1),
       (43.50, 45.00, -45.45, -42.10, 'z', 1, 1.9125, 3.825, 12, -1), (39.60, 41.10, -45.80, -42.45, 'z', -1, 3.825, 5.7375, 12, 1), (43.50, 45.00, -45.45, -42.10, 'z', 1, 5.7375, 7.65, 12, -1, 7.35)],
       landings=[(39.60, 45.00, -42.10, -39.75, 0.0), (39.60, 41.10, -42.45, -42.10, 0.0), (43.50, 45.00, -42.45, -42.10, 0.0),
                 (39.60, 45.00, -47.55, -44.60, -1.125), (41.10, 43.50, -44.60, -42.10, -1.125), (43.50, 45.00, -44.60, -44.25, -1.125),
                 (39.60, 45.00, -47.55, -45.80, 1.9125), (43.50, 45.00, -45.80, -45.45, 1.9125), (39.60, 45.00, -42.10, -39.75, 3.825), (39.60, 41.10, -42.45, -42.10, 3.825),
                 (39.60, 45.00, -47.55, -45.80, 5.7375), (43.50, 45.00, -45.80, -45.45, 5.7375), (43.50, 45.00, -42.10, -40.80, 7.65)],
       walls=[(41.02, 41.10, -44.60, -42.45, -1.125, 1.07, -0.16), (43.50, 43.58, -44.25, -42.45, -1.125, -1.15, -0.19), (39.60, 41.02, -44.60, -44.52, -1.125, 0.88, 0.88)],
       guards=[(41.05, -42.05, 43.55, -42.05, 0.0), (41.05, -42.40, 41.05, -42.05, 0.0), (43.55, -42.40, 43.55, -42.05, 0.0), (41.05, -45.85, 43.55, -45.85, 1.9125), (43.55, -45.85, 43.55, -45.50, 1.9125),
               (41.05, -42.05, 43.55, -42.05, 3.825), (41.05, -42.40, 41.05, -42.05, 3.825), (41.05, -45.85, 43.55, -45.85, 5.7375), (43.55, -45.85, 43.55, -45.50, 5.7375),
               (40.58, -47.49, 44.02, -47.49, 1.9125), (40.58, -47.49, 44.02, -47.49, 5.7375)]),      # the last two: glass that goes down past the half landing
  # open well of 0.55 m. Nine risers up from the first floor, then fifteen under the narrow second floor block, which covers the east flight only (sections C-C and F-F)
  dict(id='FS3', name='Fire stairs 3', rails='bars', flights=[(67.20, 68.70, -44.30, -42.47, 'z', 1, -1.125, 0.0, 7, 1), (69.25, 70.85, -42.15 - 11 * F3, -42.15, 'z', -1, 0.0, 1.9125, 12, -1),
       (67.20, 68.70, -42.15 - 11 * F3, -42.15, 'z', 1, 1.9125, 3.825, 12, 1), (69.25, 70.85, -42.15 - 8 * F3, -42.15, 'z', -1, 3.825, 5.259375, 9, -1),
       (67.20, 68.70, -42.15 - 8 * F3, -42.15 + 6 * F3, 'z', 1, 5.259375, 7.65, 15, 1, 7.35)],
       landings=[(67.20, 70.85, -42.15, -39.75, 0.0), (67.20, 68.70, -42.47, -42.15, 0.0), (67.20, 70.85, -47.65, -44.30, -1.125), (68.70, 69.25, -44.30, -42.15, -1.125),
                 (67.20, 70.85, -47.65, -45.80, 1.9125), (67.20, 68.70, -45.80, -42.15 - 11 * F3, 1.9125), (69.25, 70.85, -45.80, -42.15 - 11 * F3, 1.9125),
                 (67.20, 70.85, -42.15, -39.75, 3.825), (67.20, 70.85, -47.65, -42.15 - 8 * F3, 5.259375), (67.20, 68.70, -42.15 + 6 * F3, -38.40, 7.65)],
       walls=[(69.25, 69.33, -44.40, -42.15, -1.125, 0.96, -0.20), (68.62, 68.70, -44.30, -42.47, -1.125, -1.15, -0.19), (69.33, 70.85, -44.40, -44.32, -1.125, 0.95, 0.95)],
       guards=[(68.65, -42.10, 69.30, -42.10, 0.0), (68.65, -42.42, 68.65, -42.10, 0.0), (68.65, -45.85, 69.30, -45.85, 1.9125), (68.65, -45.85, 68.65, -42.20 - 11 * F3, 1.9125),
               (69.30, -45.85, 69.30, -42.20 - 11 * F3, 1.9125), (68.65, -42.10, 69.30, -42.10, 3.825), (68.65, -42.20 - 8 * F3, 69.30, -42.20 - 8 * F3, 5.259375),
               (67.72, -47.59, 70.13, -47.59, 1.9125), (67.72, -47.59, 70.13, -47.59, 5.259375)]),
  dict(id='TWR', name='Stair tower (existing)', flights=[(70.65, 73.15, -33.35, -32.20, 'x', -1, 0.0, 1.50, 10, 1), (70.95, 73.15, -32.00, -30.85, 'x', 1, 1.50, 2.91, 9, -1)],
       landings=[(73.15, 74.90, -33.35, -30.85, 0.0), ('c', 70.55, -32.10, 1.25, 1.50), (70.55, 70.65, -33.35, -32.10, 1.50), (70.55, 70.95, -32.10, -30.85, 1.50),
                 (73.15, 73.35, -32.10, -30.85, 2.91), (73.35, 74.85, -33.35, -30.85, 2.91)], spine=(70.45, 70.62, -32.22, -31.98, 1.50, 2.62),
       guards=[(73.38, -33.35, 73.38, -32.05, 2.91), (73.38, -32.05, 73.15, -32.05, 2.91)], glassrail=True),
  dict(id='LNK', name='Steps to new first floor', rails='bars', flights=[(67.35, 69.05, -37.00, -35.70, 'z', -1, 2.91, 3.825, 6)],
       landings=[(67.35, 69.05, -37.10, -37.00, 3.825), (67.35, 69.05, -35.70, -35.65, 2.91), (69.05, 71.00, -37.10, -35.65, 2.91)],
       guards=[(69.43, -37.06, 70.78, -37.06, 3.825, 'gate'), (70.80, -37.06, 71.00, -37.06, 3.825)]),        # gate of the platform lift
  dict(id='OLD', name='Steps to old school', flights=[(39.55, 42.11, -8.24, -7.03, 'z', 1, 0.0, 0.76, 5)], rails=0,      # rails: 56-wing-rooms.js
       landings=[(42.11, 42.62, -8.54, -7.03, 0.76, 0.0), (43.89, 44.75, -8.54, -6.80, 0.76, 0.0)],           # solid strips on both sides of the platform lift
       guards=[(42.16, -8.50, 42.58, -8.50, 0.76), (43.93, -8.50, 44.72, -8.50, 0.76)]),
  dict(id='RMP', name='Ramp 1:14', ramp=True, flights=[(75.10, 77.65, -20.95, -16.95, 'z', 1, 0.0, 0.286, 0), (75.10, 77.65, -15.40, -11.35, 'z', 1, 0.286, 0.572, 0), (75.65, 77.10, -8.65, -6.85, 'z', 1, 0.572, 0.76, 0)], landings=[]),
]
LIFTS = [
  dict(id='L1', x0=45.30, x1=47.05, z0=-44.90, z1=-43.00, door=(46.15, -43.00, 'x', 1), levels=[-1.125, 0.0, 3.825, 7.65], names=['Lower ground', 'Ground', 'First', 'Second'], start=0.0, rear=-1.125),
  dict(id='L2', x0=76.85, x1=78.30, z0=-30.55, z1=-28.60, door=(77.35, -28.60, 'x', 1), levels=[0.0, 2.91], names=['Ground', 'First']),
  dict(id='L3', x0=69.40, x1=70.80, z0=-37.05, z1=-35.65, levels=[2.91, 3.825], platform=True),      # beside the steps of the link
  dict(id='L4', x0=42.64, x1=43.87, z0=-8.42, z1=-6.80, levels=[0.0, 0.76], platform=True, up=1),       # beside the steps to the 1955 school (up: the upper floor lies on the +z side)
]
