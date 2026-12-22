# FIRST FLOOR (FFL 32.025 = 3.825), SECOND FLOOR (35.850 = 7.65), SEN wing first floor (31.110 = 2.91)
# foot: (x0, x1, z0, z1, top)    spaces: (code, name, type, x0, x1, z0, z1, floor offset)
F_FOOT = [
    (-0.45, 8.10, -48.40, 0.20, 8.16, 'mono_east'),     # east wing
    (8.10, 13.40, -48.40, -4.20, 7.80, 'flat'),    # corridor + core column
    (13.40, 14.75, -48.40, -29.40, 7.80, 'flat'),
    (13.40, 14.75, -12.85, -4.20, 7.80, 'flat'),
    (14.30, 39.60, -49.60, -41.00, 6.90, 'mono_south'),  # south wing classrooms
    (14.30, 39.60, -41.00, -29.40, 7.80, 'flat'),  # corridor + toilets / fitness / DCC
    (13.10, 39.60, -29.40, -12.85, 9.50, 'hall'),  # hall void (hall walls rise to 9.5)
    (39.35, 43.10, -48.00, -40.00, 8.30, 'flat'),  # atrium stair east half (from the outer face of R.107's wall)
    (39.20, 43.10, -40.00, -14.00, 7.80, 'flat'),  # atrium
    (43.10, 47.60, -48.00, -14.00, 7.80, 'flat'),
    (47.00, 71.35, -48.00, -37.10, 7.80, 'flat'),  # three storey wing (SF above part of it)
    (67.20, 71.35, -48.00, -39.75, 8.30, 'flat'),  # fire stairs 3 core: raised like the atrium stair for headroom
    (47.00, 67.25, -37.10, -29.00, 7.80, 'flat'),
]
F_SPACES = [
    ('R.111k', 'Ceramics and kiln area', 'art', 0.05, 7.65, -47.90, -44.35, 0),   # open to the art room (plan)
    ('R.111', 'Art room', 'art', 0.05, 7.65, -44.35, -31.55, 0),
    ('R.112', 'Home economics', 'homeec', 0.05, 7.65, -31.35, -15.85, 0),
    ('R.113', 'General classroom', 'classroom', 0.05, 7.65, -15.65, -8.05, 0),
    ('R.114', 'General classroom', 'classroom', 0.05, 7.65, -7.85, -0.12, 0),
    ('R.132', 'Corridor', 'corridor', 8.10, 10.25, -47.90, -4.60, 0),
    ('R.110', 'Fire stairs 2', 'stair', 10.55, 14.20, -47.70, -39.90, 0),
    ('R.131', 'Corridor', 'corridor', 10.25, 39.60, -41.00, -37.17, 0),
    ('R.109', 'Textiles', 'textiles', 14.50, 25.40, -49.10, -41.20, 0),
    ('R.108', 'General classroom', 'classroom', 25.70, 33.85, -49.10, -41.20, 0),
    ('R.107', 'Small classroom', 'classroom', 34.05, 39.35, -49.10, -41.20, 0),
    ('R.119', 'Girls toilets', 'wc', 10.55, 13.00, -36.95, -29.60, 0),
    ('R.120', 'Accessible WC', 'wc', 13.20, 15.40, -36.95, -33.00, 0),
    ('R.121', 'Boys toilets', 'wc', 15.60, 21.20, -36.95, -29.60, 0),
    ('R.121b', 'Boys toilets', 'wc', 13.20, 15.60, -32.80, -29.60, 0),
    ('R.122', 'Fitness suite', 'fitness', 21.40, 32.55, -36.95, -29.60, 0),
    ('R.123', 'DCC room', 'office', 32.75, 37.45, -36.95, -34.40, 0),
    ('R.124', 'Staff WC', 'wc', 32.75, 35.05, -34.20, -29.60, 0),
    ('R.125', 'Staff WC', 'wc', 35.25, 37.45, -34.20, -29.60, 0),
    ('R.126', 'Science prep', 'prep', 37.65, 43.35, -34.15, -29.60, 0),
    ('R.126b', 'Science prep', 'prep', 39.85, 43.35, -36.95, -34.15, 0),
    ('R.127', 'Science lab', 'lab', 43.55, 54.95, -36.95, -29.60, 0),
    ('R.127s', 'Chemical store', 'store', 37.65, 39.65, -36.95, -34.35, 0),   # a closet in the corner of the prep room (plan)
    ('R.128', 'Science lab', 'lab', 55.25, 67.00, -36.95, -29.60, 0),
    ('R.118', 'Pastoral office', 'office', 10.55, 13.10, -29.20, -25.90, 0),
    ('R.117', 'Art room storage', 'store', 10.55, 13.10, -25.70, -19.00, 0),
    ('R.116', 'General storage', 'store', 10.55, 13.10, -18.80, -13.30, 0),
    ('R.132l', 'Stair lobby', 'corridor', 10.25, 14.30, -13.10, -10.55, 0),
    ('R.015', 'Fire stairs 1', 'stair', 10.55, 14.30, -10.55, -4.60, 0),
    ('V.HALL', 'Hall (open to below)', 'void', 13.40, 39.25, -29.00, -13.20, 0),
    ('V.ATR', 'Atrium (open to below)', 'void', 39.60, 47.20, -29.40, -14.40, 0),
    ('R.106', 'Atrium stairs', 'stair', 39.60, 45.10, -47.55, -40.00, 0),
    ('LIFT', 'Lift', 'lift', 45.35, 47.00, -45.00, -42.65, 0),
    ('R.130', 'Corridor', 'corridor', 45.10, 67.00, -39.45, -37.05, 0),     # plan: north wall -39.75..-39.45, stacked on the GF wall
    ('R.130e', 'Landing', 'corridor', 39.60, 45.10, -40.00, -37.05, 0),
    ('R.130l', 'Lift lobby', 'corridor', 45.10, 47.15, -42.45, -39.45, 0),
    ('R.103', "Vice principal's office", 'office', 47.35, 51.05, -47.55, -43.00, 0),
    ('R.104', 'Store', 'store', 47.35, 49.45, -42.80, -39.75, 0),
    ('R.103l', 'Lobby', 'corridor', 49.65, 51.05, -42.80, -39.75, 0),
    ('R.102', 'Art room', 'art', 51.25, 63.65, -47.55, -39.75, 0),
    ('R.102k', 'Ceramics and kiln area', 'art', 63.65, 66.95, -47.55, -39.75, 0),
    ('R.101', 'Fire stairs 3', 'stair', 67.20, 70.85, -47.65, -39.75, 0),
    ('R.133', 'Lobby', 'corridor', 67.20, 71.00, -39.50, -37.10, 0),
]
# Rooms whose inner partitions were corrected to the plan while the outside stays as it was: their windows keep the
# layout of this stretch of outer wall ('x' or 'z' run in metres, or None) and of this room type
WIN_KEEP = {'R.127': ('x', 47.60, 53.55, 'lab'), 'R.102': ('x', 51.25, 63.80, 'art'), 'R.102k': ('x', 64.00, 66.95, 'store'),
            'R.111k': ('z', -47.90, -44.55, 'store')}
F_DOORS = [
    (7.87, -42.2, 1.0, 'z', 'single'), (7.87, -34.4, 1.0, 'z', 'single'),
    (7.87, -30.2, 1.0, 'z', 'single'), (7.87, -18.6, 1.0, 'z', 'single'), (7.87, -9.2, 1.0, 'z', 'single'),
    (7.87, -6.5, 1.0, 'z', 'single'), (9.17, -31.4, 2.1, 'x', 'double'), (9.17, -13.25, 2.1, 'x', 'double'),
    (11.3, -39.75, 1.0, 'x', 'single'), (10.4, -38.4, 2.4, 'z', 'open'), (10.4, -11.8, 2.4, 'z', 'open'),
    (12.4, -10.55, 3.4, 'x', 'open'),
    (23.3, -41.1, 1.0, 'x', 'single'), (32.6, -41.1, 1.0, 'x', 'single'), (37.4, -41.1, 1.0, 'x', 'single'),
    (11.8, -37.06, 0.9, 'x', 'single'), (14.3, -37.06, 0.95, 'x', 'single'), (18.4, -37.06, 0.9, 'x', 'single'),
    (23.0, -37.06, 1.6, 'x', 'double'), (35.9, -37.06, 0.9, 'x', 'single'), (33.9, -34.3, 0.8, 'x', 'single'),
    (36.4, -34.3, 0.8, 'x', 'single'), (41.3, -37.06, 0.9, 'x', 'single'), (43.45, -30.6, 0.9, 'z', 'single'),
    (39.1, -34.25, 1.0, 'x', 'single', None, 'hi'),   # chemical store, off the prep room
    (53.15, -37.0, 1.0, 'x', 'single', None, 'hi'), (56.7, -37.0, 1.0, 'x', 'single', None, 'hi'), (64.3, -37.0, 1.0, 'x', 'single'),
    (55.1, -30.4, 1.0, 'z', 'single', None, 'hi'),   # lab to lab
    (10.4, -28.2, 0.9, 'z', 'single'), (10.4, -18.0, 0.9, 'z', 'single'), (10.4, -15.0, 0.9, 'z', 'single'),
    (39.42, -38.5, 2.2, 'z', 'double'), (42.35, -40.0, 2.6, 'x', 'open'), (46.2, -42.55, 1.1, 'x', 'lift'),
    (48.4, -39.6, 0.9, 'x', 'single'), (50.35, -39.6, 0.9, 'x', 'single'), (50.35, -42.9, 0.9, 'x', 'single'),
    (53.6, -39.6, 1.0, 'x', 'single'), (62.1, -39.6, 1.0, 'x', 'single'),
    (47.25, -38.25, 2.4, 'z', 'double'),   # cross-corridor doors at grid 08 (plan), as on the ground floor
    (68.10, -39.6, 1.55, 'x', 'double', None, {'split': 0.65, 'sw': -1}), (67.05, -38.25, 1.9, 'z', 'double'),
]
# SEN wing first floor (existing, refurbished)
E_FOOT = [
    (71.35, 85.30, -45.95, -36.00, 6.00, 'sen'),
    (74.60, 85.50, -36.20, -11.35, 6.00, 'sen'),
    # link from the new first floor: high over the steps and the platform lift, then a low flat roof (edge at 33.70 m) to the old wall
    (67.25, 71.35, -37.10, -35.55, 7.80, 'flat'),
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
    (68.35, -33.88, 2.1, 'x', 0.0, 2.15, {'kind': 'screen', 'style': 'render'}),      # glazed end of the link
    (73.975, -30.68, 1.25, 'x', 0.9, 2.05, {'kind': 'screen', 'style': 'sen'}),        # stair tower, over the outside door
    (75.0, -31.17, 0.55, 'z', 0.0, 2.2),                                              # beside its door to the corridor
    (76.62, -36.20, 0.45, 'x', 0.0, 2.2), (79.76, -36.20, 0.5, 'x', 0.0, 2.2),        # beside the doors of ER.111 and ER.112
    (78.27, -34.27, 0.5, 'x', 0.0, 2.2), (81.17, -34.20, 0.5, 'x', 0.0, 2.2),         # beside the doors of ER.108 and ER.109
    (77.02, -31.95, 1.95, 'z', 0.0, 2.2),                                             # ER.108 to the corridor
]
E_INNER = [(80.10, 81.65, -31.80, -30.90)]      # chimney of the boiler room in ER.109
# walls that stop below the ceiling: (thickness, foot, top, line of points)
E_LOW = [(0.35, 2.91, 4.93, [(69.225, -37.10), (69.225, -35.65)])]      # between the steps and the platform lift
# outside walls that are blank on the plan: (x0, x1, z0, z1)
E_BLANK = [(67.0, 71.4, -37.2, -33.6), (68.9, 74.7, -36.0, -30.4)]
F_BLANK = [(67.0, 67.4, -37.2, -28.5), (71.0, 71.4, -39.8, -37.0)]
# SECOND FLOOR
S_FOOT = [
    (43.10, 69.10, -47.30, -38.60, 11.00, 'butterfly'),
    (43.10, 67.45, -38.60, -30.55, 11.00, 'butterfly'),
]
S_SPACES = [
    ('R.204', 'Atrium stairs', 'stair', 43.50, 45.10, -46.85, -41.25, 0),
    ('LIFT', 'Lift', 'lift', 45.35, 47.00, -45.00, -42.65, 0),
    ('R.204l', 'Lift lobby', 'corridor', 45.30, 47.15, -42.45, -41.25, 0),
    ('R.209', 'Store', 'store', 47.35, 48.25, -43.55, -41.45, 0),
    ('R.203', 'Library', 'library', 47.35, 58.85, -46.85, -43.75, 0),
    ('R.203b', 'Library', 'library', 48.45, 58.85, -43.75, -41.45, 0),
    ('R.202', 'Meditation room', 'meditation', 59.15, 67.00, -46.85, -41.45, 0),
    ('R.208', 'Corridor', 'corridor', 43.50, 67.20, -41.25, -38.85, 0),
    ('R.201', 'Fire stairs 3', 'stair', 67.20, 68.80, -46.85, -38.85, 0),
    ('R.205', 'General classroom', 'classroom', 43.50, 51.15, -38.65, -31.00, 0),
    ('R.206', 'General classroom', 'classroom', 51.45, 59.10, -38.65, -31.00, 0),
    ('R.207', 'General classroom', 'classroom', 59.40, 67.05, -38.65, -31.00, 0),
]
S_DOORS = [
    (46.2, -42.55, 1.1, 'x', 'lift'), (47.8, -41.35, 0.8, 'x', 'single'), (58.2, -41.35, 1.0, 'x', 'single'),
    (60.0, -41.35, 1.0, 'x', 'single'), (50.3, -38.75, 1.0, 'x', 'single'), (58.3, -38.75, 1.0, 'x', 'single'),
    (60.0, -38.75, 1.0, 'x', 'single'), (44.3, -41.27, 1.6, 'x', 'open'),
    (47.25, -40.05, 2.4, 'z', 'double'),   # cross-corridor doors between the stair/lift landing and the corridor (plan)
]

# Stairs: flights (x0,x1,z0,z1, axis, dir, y0, y1, risers[, open side: -1 = the low one, 1 = the high one]) ascend along axis*dir;
# landings (x0,x1,z0,z1,y) or ('c',cx,cz,r,y) = half a disc towards -x; guards (x0,z0, x1,z1, y) = balustrades
STAIRS = [
  dict(id='FS1', name='Fire stairs 1', flights=[(10.60, 12.35, -8.95, -5.90, 'z', 1, 0.0, 1.9125, 12), (12.55, 14.25, -8.95, -5.90, 'z', -1, 1.9125, 3.825, 12)],
       landings=[(10.55, 14.30, -10.55, -8.95, 0.0), (10.55, 14.30, -5.90, -4.60, 1.9125), (10.55, 14.30, -10.55, -8.95, 3.825)], spine=(12.35, 12.55, -8.95, -5.90, 0.0, 4.9)),
  dict(id='FS2', name='Fire stairs 2', flights=[(10.60, 12.30, -45.65, -42.30, 'z', -1, 0.0, 1.9125, 12), (12.45, 14.15, -45.65, -42.30, 'z', 1, 1.9125, 3.825, 12)],
       landings=[(10.55, 14.20, -42.30, -39.90, 0.0), (10.55, 14.20, -47.70, -45.65, 1.9125), (10.55, 14.20, -42.30, -39.90, 3.825)], spine=(12.30, 12.45, -45.65, -42.30, 0.0, 4.9)),
  dict(id='ATR', name='Atrium stairs', flights=[(42.55, 45.05, -44.30, -42.30, 'z', 1, -1.125, 0.0, 7), (39.65, 42.35, -45.30, -42.30, 'z', -1, 0.0, 1.9125, 12),
       (42.55, 45.05, -45.30, -42.30, 'z', 1, 1.9125, 3.825, 12), (39.65, 43.35, -45.30, -42.30, 'z', -1, 3.825, 5.7375, 12), (43.55, 45.05, -45.30, -42.30, 'z', 1, 5.7375, 7.65, 12)],
       landings=[(39.60, 45.10, -42.30, -40.00, 0.0), (39.60, 45.10, -47.55, -44.30, -1.125), (39.60, 45.10, -47.55, -45.30, 1.9125), (39.60, 45.10, -42.30, -40.00, 3.825),
                 (39.60, 45.10, -47.55, -45.30, 5.7375), (43.50, 45.10, -42.30, -41.30, 7.65)], glass=True, spine=(42.35, 42.55, -45.30, -42.30, -1.125, 0.0)),
  dict(id='FS3', name='Fire stairs 3', flights=[(67.25, 68.95, -44.00, -42.00, 'z', 1, -1.125, 0.0, 7), (69.15, 70.80, -45.40, -42.00, 'z', -1, 0.0, 1.9125, 12),
       (67.25, 68.95, -45.40, -42.00, 'z', 1, 1.9125, 3.825, 12), (69.15, 70.80, -45.40, -42.00, 'z', -1, 3.825, 5.7375, 12), (67.25, 68.75, -45.40, -42.00, 'z', 1, 5.7375, 7.65, 12)],
       landings=[(67.20, 70.85, -42.00, -39.75, 0.0), (67.20, 70.85, -47.65, -44.00, -1.125), (67.20, 70.85, -47.65, -45.40, 1.9125), (67.20, 70.85, -42.00, -39.75, 3.825),
                 (67.20, 70.85, -47.65, -45.40, 5.7375), (67.20, 68.80, -42.00, -38.85, 7.65)], spine=(68.95, 69.15, -45.40, -42.00, -1.125, 9.0)),
  dict(id='TWR', name='Stair tower (existing)', flights=[(70.65, 73.15, -33.35, -32.20, 'x', -1, 0.0, 1.50, 10, 1), (70.95, 73.15, -32.00, -30.85, 'x', 1, 1.50, 2.91, 9, -1)],
       landings=[(73.15, 74.90, -33.35, -30.85, 0.0), ('c', 70.55, -32.10, 1.25, 1.50), (70.55, 70.65, -33.35, -32.10, 1.50), (70.55, 70.95, -32.10, -30.85, 1.50),
                 (73.15, 73.35, -32.10, -30.85, 2.91), (73.35, 74.85, -33.35, -30.85, 2.91)], spine=(70.45, 70.62, -32.22, -31.98, 1.50, 2.62),
       guards=[(73.38, -33.35, 73.38, -32.05, 2.91), (73.38, -32.05, 73.15, -32.05, 2.91)], glassrail=True),
  dict(id='LNK', name='Steps to new first floor', flights=[(67.35, 69.05, -37.00, -35.70, 'z', -1, 2.91, 3.825, 6)],
       landings=[(67.35, 69.05, -37.10, -37.00, 3.825), (67.35, 69.05, -35.70, -35.65, 2.91), (69.05, 71.00, -37.10, -35.65, 2.91)],
       guards=[(69.40, -37.06, 71.00, -37.06, 3.825)]),
  dict(id='OLD', name='Steps to old school', flights=[(39.30, 43.80, -6.88, -5.97, 'z', 1, 0.0, 0.6, 4)], landings=[]),
  dict(id='RMP', name='Ramp 1:14', ramp=True, flights=[(75.10, 77.65, -20.95, -16.95, 'z', 1, 0.0, 0.286, 0), (75.10, 77.65, -15.40, -11.35, 'z', 1, 0.286, 0.572, 0), (75.65, 77.00, -8.65, -6.85, 'z', 1, 0.572, 0.6, 0)], landings=[]),
]
LIFTS = [
  dict(id='L1', x0=45.35, x1=47.00, z0=-45.00, z1=-42.65, door=(46.2, -42.65, 'x', 1), levels=[0.0, 3.825, 7.65], names=['Ground', 'First', 'Second']),
  dict(id='L2', x0=76.85, x1=78.30, z0=-30.55, z1=-28.60, door=(77.35, -28.60, 'x', 1), levels=[0.0, 2.91], names=['Ground', 'First']),
  dict(id='L3', x0=69.40, x1=70.80, z0=-37.05, z1=-35.65, levels=[2.91, 3.825], platform=True),      # beside the steps of the link
]
