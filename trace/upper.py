# FIRST FLOOR (FFL 32.025 = 3.825), SECOND FLOOR (35.850 = 7.65), SEN wing first floor (31.110 = 2.91)
# foot: (x0, x1, z0, z1, top)    spaces: (code, name, type, x0, x1, z0, z1, floor offset)
F_FOOT = [
    (-0.45, 8.10, -48.40, 0.20, 8.16, 'mono_east'),     # east wing
    (8.10, 13.40, -48.40, -4.20, 7.80, 'flat'),    # corridor + core column
    (13.40, 14.75, -48.40, -29.20, 7.80, 'flat'),
    (13.40, 14.75, -12.85, -4.20, 7.80, 'flat'),
    (14.30, 39.60, -49.60, -41.00, 6.90, 'mono_south'),  # south wing classrooms
    (14.30, 39.60, -41.00, -29.20, 7.80, 'flat'),  # corridor + toilets / fitness / DCC
    (13.10, 39.60, -29.20, -12.85, 9.50, 'hall'),  # hall void (hall walls rise to 9.5)
    (39.35, 43.10, -48.00, -40.00, 8.30, 'flat'),  # atrium stair east half (from the outer face of R.107's wall)
    (39.20, 43.10, -40.00, -14.00, 7.80, 'flat'),  # atrium
    (43.10, 47.60, -48.00, -14.00, 7.80, 'flat'),
    (47.00, 71.30, -48.00, -37.10, 7.80, 'flat'),  # three storey wing (SF above part of it)
    (67.20, 71.30, -48.00, -39.75, 8.30, 'flat'),  # fire stairs 3 core: raised like the atrium stair for headroom
    (47.00, 67.10, -37.10, -29.00, 7.80, 'flat'),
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
    ('R.119', 'Girls toilets', 'wc', 10.55, 13.15, -36.90, -29.20, 0),
    ('R.119b', 'Girls toilets', 'wc', 13.15, 14.30, -32.70, -29.20, 0),     # behind the accessible WC
    ('R.120', 'Accessible WC', 'wc', 13.45, 15.30, -35.85, -33.30, 0),
    ('R.120l', 'Lobby', 'corridor', 13.45, 15.30, -37.17, -36.15, 0),        # recess in front of its door
    ('R.121', 'Boys toilets', 'wc', 15.60, 18.20, -36.90, -29.20, 0),        # then a double wall with a duct up to x 19.10
    ('R.121b', 'Boys toilets', 'wc', 14.50, 15.60, -32.70, -29.20, 0),
    ('R.122', 'Fitness suite', 'fitness', 19.10, 32.05, -36.90, -29.20, 0),
    ('R.123', 'DCC room', 'office', 32.85, 35.90, -36.90, -34.00, 0),
    ('R.124', 'Staff WC', 'wc', 32.85, 35.20, -33.75, -30.45, 0),
    ('R.124l', 'Staff WC lobby', 'wc', 35.20, 35.90, -33.75, -32.65, 0),
    ('R.124w', 'Staff WC cubicle', 'wc', 32.85, 35.20, -30.30, -29.20, 0),
    ('R.125', 'Staff WC', 'wc', 35.45, 37.90, -32.40, -30.45, 0),
    ('R.125w', 'Staff WC cubicle', 'wc', 35.45, 37.90, -30.30, -29.20, 0),
    ('R.125l', 'Lobby', 'corridor', 36.15, 37.90, -37.17, -32.65, 0),        # recess off the corridor: staff WCs and science prep
    ('R.126', 'Science prep', 'prep', 38.15, 43.20, -34.10, -29.20, 0),
    ('R.126b', 'Science prep', 'prep', 39.90, 43.20, -36.95, -34.10, 0),
    ('R.127', 'Science lab', 'lab', 43.45, 54.95, -36.95, -29.20, 0),
    ('R.127s', 'Chemical store', 'store', 38.15, 39.65, -36.95, -34.35, 0),   # a closet in the corner of the prep room (plan)
    ('R.128', 'Science lab', 'lab', 55.25, 67.00, -36.95, -29.20, 0),
    ('R.118', 'Pastoral office', 'office', 10.55, 13.00, -28.95, -24.65, 0),
    ('R.117', 'Art room storage', 'store', 10.55, 13.00, -24.40, -17.40, 0),
    ('R.116', 'General storage', 'store', 10.55, 13.00, -17.20, -13.25, 0),
    ('R.132l', 'Stair lobby', 'corridor', 10.25, 14.30, -13.10, -10.55, 0),
    ('R.015', 'Fire stairs 1', 'stair', 10.55, 14.30, -10.55, -4.60, 0),
    ('V.HALL', 'Hall (open to below)', 'void', 13.30, 39.25, -28.90, -13.20, 0),
    ('V.ATR', 'Atrium (open to below)', 'void', 39.60, 47.20, -28.90, -14.40, 0),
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
    ('R.133', 'Lobby', 'corridor', 67.20, 71.00, -39.55, -37.10, 0),
]
# Rooms whose inner partitions were corrected to the plan while the outside stays as it was: their windows keep the
# layout of this stretch of outer wall ('x' or 'z' run in metres, or None) and of this room type
WIN_KEEP = {'R.127': ('x', 47.60, 53.55, 'lab'), 'R.102': ('x', 51.25, 63.80, 'art'), 'R.102k': ('x', 64.00, 66.95, 'store'),
            'R.111k': ('z', -47.90, -44.55, 'store'), 'V.ATR': ('z', -29.00, -14.40, 'void')}
# pieces of wall that stand inside a room: (x0, x1, z0, z1)
F_INNER = [
    (21.05, 21.30, -36.90, -34.75),      # fitness suite: stub between the entrance and the machines
    (34.55, 35.20, -32.65, -32.40),      # staff WC R.124: end of the lobby
]
# glazed panels in internal walls: (x, z, width, axis, sill, head), heights above the floor
VIEWS = [
    (20.62, -37.0, 0.85, 'x', 0.1, 2.2),      # side panel of the fitness suite door
]
# door: (x, z, width, axis, kind[, floor level or None[, extras]]); extras 'hi' or {'hi': 1 hinged at the higher coordinate,
# 'sw': 1 / -1 the leaf opens towards the higher / lower coordinate (default: into the room), 'split': share of the first of two leaves}
F_DOORS = [
    (7.87, -42.2, 1.0, 'z', 'single'), (7.87, -34.4, 1.0, 'z', 'single'),
    (7.87, -30.2, 1.0, 'z', 'single'), (7.87, -18.6, 1.0, 'z', 'single'), (7.87, -9.2, 1.0, 'z', 'single'),
    (7.87, -6.5, 1.0, 'z', 'single'), (9.17, -31.4, 2.1, 'x', 'double'), (9.17, -13.25, 2.1, 'x', 'double'),
    (11.3, -39.75, 1.0, 'x', 'single'), (10.4, -38.4, 2.4, 'z', 'open'), (10.4, -11.8, 2.4, 'z', 'open'),
    (12.4, -10.55, 3.4, 'x', 'open'),
    (23.3, -41.1, 1.0, 'x', 'single'), (32.6, -41.1, 1.0, 'x', 'single'), (37.4, -41.1, 1.0, 'x', 'single'),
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
    (39.42, -38.5, 2.2, 'z', 'double'), (42.35, -40.0, 2.6, 'x', 'open'), (46.2, -42.55, 1.1, 'x', 'lift'),
    (48.4, -39.6, 0.9, 'x', 'single'), (50.35, -39.6, 0.9, 'x', 'single'), (50.35, -42.9, 0.9, 'x', 'single'),
    (53.6, -39.6, 1.0, 'x', 'single'), (62.1, -39.6, 1.0, 'x', 'single'),
    (47.25, -38.25, 2.4, 'z', 'double'),   # cross-corridor doors at grid 08 (plan), as on the ground floor
    (68.6, -39.65, 0.95, 'x', 'single'), (67.05, -38.25, 1.9, 'z', 'double'),
]
# SEN wing first floor (existing, refurbished)
E_FOOT = [
    (71.40, 86.00, -46.00, -36.00, 6.00, 'sen'),
    (74.30, 86.00, -36.20, -11.40, 6.00, 'sen'),
    (71.40, 74.60, -35.80, -30.10, 6.50, 'flat'),
    (67.10, 71.40, -37.10, -29.00, 6.50, 'flat'),     # link from new first floor
]
E_FOOT_CIRC = [(71.40, -32.95, 2.85, 6.50)]
E_SPACES = [
    ('ER.111', 'General classroom', 'classroom', 71.85, 77.90, -45.60, -36.70, 0),
    ('ER.112', 'General classroom', 'classroom', 78.20, 84.85, -45.60, -36.70, 0),
    ('ER.110', 'Corridor', 'corridor', 74.80, 84.85, -36.50, -34.60, 0),
    ('ER.107', 'Stair landing', 'corridor', 71.40, 74.40, -32.40, -30.50, 0),
    ('ER.107v', 'Stairwell', 'void', 71.40, 74.40, -35.40, -32.40, 0),
    ('R.133s', 'Steps to new first floor', 'stair', 67.25, 69.35, -37.10, -35.60, 0),
    ('R.133l', 'Landing', 'corridor', 67.25, 70.20, -35.60, -33.30, 0),
    ('R.133x', 'Plant', 'plant', 69.55, 71.10, -37.00, -35.80, 0),
    ('R.133n', 'Store', 'store', 67.25, 68.45, -33.10, -29.40, 0),
    ('ER.108', 'Office (HSCL)', 'office', 77.00, 79.60, -34.40, -31.20, 0),
    ('ER.109', 'Resource room', 'office', 79.80, 84.85, -34.40, -31.20, 0),
    ('ER.104', 'Lobby', 'corridor', 74.85, 76.20, -34.40, -26.70, 0),
    ('ER.104b', 'Lobby', 'corridor', 76.20, 79.70, -27.90, -26.70, 0),
    ('ERLIFT', 'Lift', 'lift', 76.40, 77.75, -30.90, -28.10, 0),
    ('ER.105', 'Store', 'store', 77.95, 79.70, -30.90, -28.10, 0),
    ('ER.106', 'Guidance office', 'office', 79.90, 84.85, -30.90, -26.90, 0),
    ('ER.103', 'Corridor', 'corridor', 74.85, 77.60, -26.70, -20.90, 0),
    ('ER.102', 'Small classroom', 'classroom', 77.80, 84.85, -26.50, -21.10, 0),
    ('ER.101', 'Multimedia room', 'media', 74.85, 84.85, -20.70, -11.60, 0),
]
E_SPACE_CIRC = [('ER.107c', 71.40, -32.95, 2.45)]
E_DOORS = [
    (76.6, -36.6, 1.0, 'x', 'single'), (79.4, -36.6, 1.0, 'x', 'single'), (78.3, -34.5, 0.9, 'x', 'single'),
    (81.0, -34.5, 0.9, 'x', 'single'), (75.5, -34.5, 1.3, 'x', 'open'),
    (80.5, -26.7, 0.9, 'x', 'single'), (78.8, -28.0, 0.8, 'x', 'single'), (77.7, -22.0, 1.0, 'z', 'single'),
    (76.2, -20.8, 1.0, 'x', 'single'), (76.3, -29.5, 1.0, 'z', 'lift'), (74.6, -31.5, 1.2, 'z', 'open'), (69.2, -33.2, 0.9, 'x', 'single'),
    (69.87, -35.7, 0.6, 'x', 'single'),   # riser / plant cupboard access door off the landing
]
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

# Stairs: flights (x0,x1,z0,z1, axis, dir, y0, y1, risers) ascend along axis*dir; landings (x0,x1,z0,z1,y) or ('c',cx,cz,r,y)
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
  dict(id='TWR', name='Stair tower (existing)', flights=[(69.60, 74.25, -35.00, -33.55, 'x', -1, 0.0, 2.91, 18)],
       landings=[(71.40, 74.40, -32.40, -30.50, 0.0), ('c', 71.40, -32.95, 2.45, 0.0), (71.40, 74.40, -32.40, -30.50, 2.91), ('c', 71.40, -32.95, 2.45, 2.91)], glassrail=True),
  dict(id='LNK', name='Steps to new first floor', flights=[(67.30, 69.30, -37.05, -35.60, 'z', -1, 2.91, 3.825, 6)], landings=[]),
  dict(id='OLD', name='Steps to old school', flights=[(39.30, 43.80, -6.88, -5.97, 'z', 1, 0.0, 0.6, 4)], landings=[]),
  dict(id='RMP', name='Ramp 1:14', ramp=True, flights=[(75.25, 77.70, -16.00, -7.40, 'z', 1, 0.0, 0.6, 0), (74.85, 80.75, -11.50, -7.40, 'z', 1, 0.3, 0.6, 0)], landings=[]),
]
LIFTS = [
  dict(id='L1', x0=45.35, x1=47.00, z0=-45.00, z1=-42.65, door=(46.2, -42.65, 'x', 1), levels=[0.0, 3.825, 7.65], names=['Ground', 'First', 'Second']),
  dict(id='L2', x0=76.40, x1=77.75, z0=-30.90, z1=-28.10, door=(76.40, -29.5, 'z', -1), levels=[0.0, 2.91], names=['Ground', 'First']),
]
