# GROUND FLOOR (FFL 28.200 = 0.0).  Model metres: X west+, Z north+, origin grid 01/A.
# FOOT: building outline pieces (outer faces).  Walls = FOOT - SPACES - OPENINGS.
# SPACE: [code, name, type, x0, x1, z0, z1, (floor offset)]

FOOT = [
    (-0.45, 8.10, -48.40, 0.20, 3.825, 'none'),      # east wing (FF above)
    (8.10, 10.25, -47.30, -4.20, 3.825, 'none'),     # corridor (recessed pitch-access porch at its south end, FF over)
    (10.25, 14.75, -48.40, -4.20, 3.825, 'none'),    # core column
    (14.30, 39.60, -49.60, -29.00, 3.825, 'none'),   # south wing + changing block
    (13.10, 39.60, -29.40, -12.85, 3.825, 'none'),   # GP hall
    (39.20, 47.60, -48.00, -14.00, 3.825, 'none'),   # atrium + stairs
    (39.20, 45.20, -14.40, -6.80, 4.60, 'flat'),     # entrance hall R.037
    (47.00, 67.25, -48.00, -29.00, 3.825, 'none'),   # three storey wing
    (67.00, 71.35, -48.00, -37.10, 3.825, 'none'),   # its fire stairs 3 and the lobby in front of them
    (67.00, 74.80, -37.10, -33.70, 2.91, 'none'),    # lobby and passage to the old building
    (71.35, 85.30, -45.95, -36.00, 2.91, 'none'),    # SEN wing (existing): classrooms, then the long body
    (74.60, 85.50, -36.20, -11.35, 2.91, 'none'),
    (70.55, 75.10, -33.70, -30.50, 2.91, 'none'),    # stair tower (existing), its round end is in FOOT_CIRC
    (74.95, 80.25, -11.60, -8.45, 3.40, 'flat'),     # link ER.020
    (37.30, 45.20, -6.85, 4.50, 4.60, 'old55'),      # 1955 east cross wing
    (45.20, 75.00, -6.85, 1.06, 4.20, 'old55'),      # 1955 main range
    (45.20, 73.00, 1.00, 3.46, 3.45, 'flat'),        # 1955 north lean-to corridor
    (74.95, 81.75, -8.70, 2.55, 3.60, 'flat'),       # west wing (SEN office, parents)
    (72.95, 75.50, 1.00, 3.46, 3.55, 'flat'),        # west end of the corridor
    (72.30, 75.50, 3.40, 6.55, 3.55, 'flat'),        # porch
    (75.45, 83.95, 2.50, 6.90, 3.55, 'flat'), (81.70, 83.95, 1.85, 2.55, 3.55, 'flat'),      # visitor WCs block
]

SPACES = [
    # ---------- east wing ----------
    ('R.017', 'Engineering', 'workshop', 0.05, 7.65, -47.90, -28.00),
    ('R.018', 'Technology prep', 'prep', 0.05, 7.65, -27.60, -20.00),
    ('R.019', 'Construction studies', 'workshop', 0.05, 7.65, -19.70, -0.12),
    ('R.035', 'Corridor', 'corridor', 8.10, 10.25, -44.70, -4.60),
    ('R.035p', 'Porch', 'porch', 8.10, 10.25, -47.05, -44.85),     # lobby between two pairs of doors; open recess beyond (plan: PITCH ACCESS)
    # ---------- core column ----------
    ('R.016', 'Fire stairs 2', 'stair', 10.55, 14.20, -47.70, -39.90),
    ('R.034', 'Corridor', 'corridor', 10.25, 14.50, -39.60, -37.17),
    ('R.025', 'Boys toilets', 'wc', 10.55, 15.65, -36.85, -33.20),     # plan: basins back to back on the partition at z -33.2..-32.9
    ('R.024', 'Girls toilets', 'wc', 10.55, 15.65, -32.95, -29.40),
    ('R.035h', 'Hall lobby', 'corridor', 10.55, 13.10, -29.20, -27.30),
    ('R.023', 'First aid office', 'office', 10.55, 13.10, -27.10, -23.25),
    ('R.022', 'PE equipment store 1', 'store', 10.55, 13.10, -23.05, -18.30),
    ('R.021', 'PE equipment store 2', 'store', 10.55, 13.10, -18.10, -13.40),
    ('R.036', 'Stair lobby', 'corridor', 10.25, 14.30, -12.95, -10.55),
    ('R.020', 'Fire stairs 1', 'stair', 10.55, 14.30, -10.55, -4.60),
    # ---------- south wing ----------
    ('R.034b', 'Corridor', 'corridor', 14.50, 34.40, -41.00, -37.17),
    ('R.034c', 'Corridor', 'corridor', 34.40, 39.25, -40.00, -37.17),
    ('R.015', 'Technology room', 'workshop', 14.50, 34.00, -49.20, -41.30),
    ('R.014', 'Boiler room', 'plant', 34.40, 39.25, -49.20, -44.80),
    ('R.013', 'GP room store', 'store', 34.65, 39.25, -44.60, -40.25),  # x0 34.40 left the store open to the corridor bay
    ('R.026', 'Changing lobby', 'corridor', 15.85, 18.15, -36.85, -29.40),
    ('R.028', 'Visitor shower / changing', 'wc', 18.35, 21.15, -36.85, -33.40),
    ('R.029', 'Tutor shower / changing', 'wc', 21.35, 24.15, -36.85, -33.40),
    ('R.027', 'PE tutor control room', 'office', 18.35, 24.15, -31.47, -29.40),
    ('R.027l', 'Changing lobby', 'corridor', 18.35, 24.15, -33.15, -31.70),
    ('R.030', 'Changing suite 1', 'changing', 24.40, 34.00, -36.85, -33.20),
    ('R.031', 'Changing suite 2', 'changing', 24.40, 34.00, -32.95, -29.40),
    ('R.003', 'Store', 'store', 34.40, 36.30, -36.85, -34.60),
    ('R.004', 'WC / changing', 'wc', 36.50, 39.25, -36.85, -34.60),
    ('R.002', 'Servery / kitchenette', 'kitchen', 34.40, 39.25, -34.40, -29.40),
    # ---------- hall ----------
    ('R.032', 'GP hall', 'hall', 13.40, 39.25, -29.00, -13.20),
    # ---------- atrium & entrance ----------
    ('R.001a', 'Dining & servery counter', 'atrium', 39.60, 47.20, -36.85, -29.40),
    ('R.001', 'Atrium & student social space', 'atrium', 39.60, 47.20, -29.40, -14.40),
    ('R.037', 'Entrance hall', 'lobby', 39.55, 44.75, -14.00, -6.80),
    # ---------- three storey wing ----------
    ('R.106', 'Atrium stairs', 'stair', 39.60, 45.10, -47.55, -40.00),
    ('LIFT', 'Lift', 'lift', 45.35, 47.00, -45.00, -42.65),
    ('R.033l', 'Lift lobby', 'corridor', 45.10, 47.30, -42.45, -39.45),
    ('R.010', 'Switch room', 'plant', 47.55, 49.80, -47.55, -39.75),   # x0 47.30 left no wall to the lift lobby
    ('R.009', 'Classroom', 'classroom', 50.00, 55.35, -47.55, -39.75),
    ('R.008', 'Technical graphics', 'graphics', 55.60, 66.85, -47.55, -39.75),
    ('R.033', 'Corridor', 'corridor', 45.10, 67.00, -39.45, -37.05),     # plan: north wall -39.75..-39.45 (corridor 2.4 m)
    ('R.033e', 'Corridor', 'corridor', 39.60, 45.10, -40.00, -36.85),
    ('R.005', 'Music room', 'music', 47.40, 59.05, -36.80, -29.40),
    ('R.006', 'General classroom', 'classroom', 59.30, 66.85, -36.80, -29.40),
    ('R.007', 'Fire stairs 3', 'stair', 67.20, 70.85, -47.65, -39.75),
    ('R.038', 'Lobby', 'corridor', 67.20, 71.00, -39.45, -37.15),
    ('R.038b', 'Lobby', 'corridor', 67.30, 71.00, -37.00, -34.05),     # lower ceiling: the link of the first floor is above it
    ('R.038c', 'Passage', 'corridor', 71.00, 74.75, -35.60, -34.05),
    # ---------- SEN wing (existing, refurbished) ----------
    ('ER.025', 'General learning difficulties', 'sen', 71.80, 78.00, -45.50, -36.40),
    ('ER.S08', 'Practical activities room', 'sen', 78.20, 84.85, -45.50, -38.45),
    ('ER.S07', 'SEN storage / sluice', 'store', 79.75, 84.85, -38.35, -36.40),
    ('ER.026', 'Plant room', 'plant', 80.00, 84.85, -36.05, -30.85),
    ('ER.024', 'Stairs', 'stair', 70.55, 74.90, -33.35, -30.85),
    ('ER.023', 'Stair hall', 'corridor', 75.10, 77.10, -36.15, -30.75),
    ('ER.023b', 'Passage', 'corridor', 78.25, 79.60, -38.35, -30.90),        # to the practical rooms, behind the glazed screens
    ('ER.023c', 'Passage', 'corridor', 77.10, 78.05, -36.15, -34.00),
    ('ER.023d', 'Passage', 'corridor', 77.30, 78.25, -33.85, -30.90),
    ('ERLIFT', 'Lift', 'lift', 76.85, 78.30, -30.55, -28.60),
    ('ER.022', 'Corridor', 'corridor', 75.10, 77.65, -28.25, -25.70),
    ('ER.022b', 'Corridor', 'corridor', 75.10, 76.55, -30.65, -28.25),
    ('ER.022c', 'Passage', 'corridor', 77.65, 78.40, -28.25, -26.45),        # in front of the lift
    ('ER.021', 'Corridor', 'corridor', 75.10, 77.65, -25.60, -20.95),
    ('ER.021r', 'Ramp', 'ramp', 75.10, 77.65, -20.95, -16.95),               # two ramps 1:14 of 4 m, 286 mm each
    ('ER.021m', 'Corridor', 'corridor', 75.10, 77.65, -16.95, -15.40, 0.286),
    ('ER.021s', 'Ramp', 'ramp', 75.10, 77.65, -15.40, -11.85),
    ('ER.S06', 'Lobby', 'corridor', 78.60, 80.05, -30.40, -26.20),
    ('ER.S06a', 'Passage', 'corridor', 78.60, 79.60, -30.80, -30.40),
    ('ER.S06b', 'Passage', 'corridor', 80.05, 81.55, -28.50, -26.45),
    ('ER.S06c', 'Passage', 'corridor', 78.00, 80.05, -26.20, -24.00),
    ('ER.S05', 'SEN accessible WC', 'wc', 80.40, 84.85, -30.40, -28.65),
    ('ER.S04', 'SEN assisted shower', 'wc', 81.70, 84.85, -28.50, -26.45),
    ('ER.S03', 'SEN multi-sensory room', 'sensory', 80.20, 85.10, -26.20, -23.05),
    ('ER.S02', 'SEN base class & safe space', 'sen', 78.00, 85.05, -22.90, -11.85),
    ('ER.S02e', 'SEN base class & safe space', 'alcove', 78.00, 80.05, -23.90, -22.90),      # the part of the room behind its door
    ('ER.020', 'Link corridor', 'corridor', 75.25, 79.90, -11.35, -8.65, 0.572),
    ('ER.020r', 'Ramp', 'ramp', 75.65, 77.10, -8.65, -6.85),                 # up to the corridor of the 1955 school
    # ---------- 1955 school (floor +0.70) ----------
    ('ER.014', 'Entrance lobby', 'lobby', 37.80, 40.70, -6.00, 3.90, 0.6),
    ('ER.014s', 'Entrance lobby', 'lobby', 40.70, 44.60, -6.00, -4.45, 0.6),
    ('ER.014o', 'Steps to old school', 'stair', 39.20, 43.90, -6.90, -5.95, 0),
    ('ER.013', 'Reception', 'office', 40.90, 44.60, -4.30, 0.60, 0.6),
    ('ER.014b', 'Front office', 'office', 40.90, 44.60, 0.80, 3.90, 0.6),
    ('ER.012', 'Plant room', 'plant', 45.00, 47.30, -6.00, -1.55, 0.6),
    ('ER.011', 'Photocopy room', 'store', 45.00, 50.55, -1.35, 0.45, 0.6),
    ('ER.010', "Principal's office", 'office', 48.35, 53.35, -6.00, -1.55, 0.6),
    ('ER.010b', "Principal's office", 'office', 50.85, 53.35, -1.55, 0.45, 0.6),
    ('ER.009', 'Meeting room', 'office', 53.55, 57.30, -6.00, 0.45, 0.6),
    ('ER.007', 'Staff WC', 'wc', 58.25, 62.10, -6.00, -2.95, 0.6),
    ('ER.008', 'Staff WC', 'wc', 58.25, 62.10, -2.75, 0.45, 0.6),
    ('ER.005', 'Cloak room', 'store', 62.30, 64.60, -6.00, -2.20, 0.6),
    ('ER.004', 'Kitchenette', 'kitchen', 62.30, 64.60, -2.00, 0.45, 0.6),
    ('ER.003', 'Staff room', 'staff', 65.10, 73.30, -6.00, 0.45, 0.6),
    ('ER.002', 'Corridor', 'corridor', 45.00, 73.50, 1.06, 2.80, 0.6),
    ('ER.002b', 'Corridor', 'corridor', 73.50, 77.10, -5.30, 4.00, 0.6),
    ('ER.002c', 'Corridor', 'corridor', 73.50, 75.00, -6.00, -5.30, 0.6),
    ('ER.002d', 'Corridor', 'corridor', 73.00, 73.50, 2.80, 4.00, 0.6),
    ('ER.002e', 'Passage', 'corridor', 75.65, 77.10, -6.85, -5.40, 0.6),     # end of the ramp from the link
    ('ER.S01', 'SEN office', 'office', 77.45, 81.00, -8.00, -1.10, 0.6),
    ('ER.019', 'Parents room', 'office', 77.45, 81.00, -0.80, 2.20, 0.6),
    ('ER.018', 'Corridor', 'corridor', 77.45, 81.35, 2.50, 4.05, 0.6),
    ('ER.001', 'Staff & SEN entrance', 'lobby', 73.00, 75.35, 4.30, 6.05, 0.6),
    ('ER.015', 'Visitors WC', 'wc', 75.95, 78.65, 4.30, 6.10, 0.6),
    ('ER.016', 'Visitors WC', 'wc', 78.80, 81.35, 4.20, 6.10, 0.6),
    ('ER.017', 'Visitors WC', 'wc', 81.50, 83.25, 2.55, 6.10, 0.6),
]

# DOORS: (x, z, width, axis, kind[, floor level or None[, 'hi']])  axis 'x' = wall runs along X (you pass in Z);
# 'hi' = hinged at the end with the higher coordinate, as drawn on the plan (otherwise at the lower one)
DOORS = [
    # east wing
    (3.0, -47.95, 1.8, 'x', 'ext2'), (-0.2, -29.0, 1.0, 'z', 'ext'), (-0.2, -13.7, 1.8, 'z', 'ext2'),
    (7.87, -43.4, 1.0, 'z', 'single'), (7.87, -32.6, 1.0, 'z', 'single', None, 'hi'), (5.55, -27.8, 1.7, 'x', 'double'),   # Engineering to its prep room
    (5.5, -19.85, 1.6, 'x', 'double'), (7.87, -15.2, 1.0, 'z', 'single'),
    (9.17, -44.78, 1.8, 'x', 'double'), (9.17, -47.18, 1.65, 'x', 'ext2'), (9.17, -37.17, 2.1, 'x', 'double'), (9.17, -13.2, 2.1, 'x', 'double'),
    (9.17, -4.4, 1.8, 'x', 'ext2'),
    # core column
    (12.4, -48.05, 1.6, 'x', 'ext2'), (13.2, -39.75, 1.0, 'x', 'single'), (10.4, -38.4, 2.4, 'z', 'open'),
    (12.0, -37.0, 1.0, 'x', 'single'), (12.0, -29.25, 1.0, 'x', 'single'),
    (10.4, -25.2, 0.9, 'z', 'single'), (10.4, -21.0, 1.0, 'z', 'single'), (10.4, -16.0, 1.0, 'z', 'single'),
    (13.25, -20.7, 1.6, 'z', 'double'), (13.25, -15.75, 1.6, 'z', 'double'),
    (10.4, -11.75, 2.4, 'z', 'open'), (12.4, -10.55, 3.4, 'x', 'open'),
    # south wing
    (14.5, -38.3, 1.8, 'z', 'open'), (19.1, -41.15, 1.0, 'x', 'single'), (31.6, -41.15, 1.0, 'x', 'single'),
    (37.9, -49.4, 1.6, 'x', 'ext2'), (36.6, -40.12, 1.0, 'x', 'single'),
    (17.0, -37.0, 1.4, 'x', 'open'), (15.75, -35.3, 0.9, 'z', 'single'), (15.75, -31.4, 0.9, 'z', 'single'),
    (17.0, -29.2, 1.2, 'x', 'single'), (19.8, -37.0, 0.9, 'x', 'single'), (22.75, -37.0, 0.9, 'x', 'single'),
    (21.0, -32.0, 0.9, 'z', 'single'), (21.2, -31.58, 0.9, 'x', 'single'), (24.27, -32.5, 0.95, 'z', 'single'),
    (25.4, -37.0, 0.95, 'x', 'single'), (24.27, -30.5, 0.95, 'z', 'single'),
    (35.4, -37.0, 0.9, 'x', 'single'), (37.9, -37.0, 0.9, 'x', 'single'), (35.4, -34.5, 0.9, 'x', 'single'),
    (39.42, -31.6, 1.2, 'z', 'single'), (39.42, -38.5, 2.2, 'z', 'double'),
    # hall
    (13.25, -28.25, 1.6, 'z', 'double'), (10.4, -28.25, 1.6, 'z', 'open'), (39.42, -26.1, 1.3, 'z', 'single'), (39.42, -15.1, 1.3, 'z', 'single'),
    (20.4, -13.02, 1.8, 'x', 'ext2'), (32.1, -13.02, 2.0, 'x', 'ext2'),
    # atrium / entrance
    (42.2, -14.2, 2.2, 'x', 'double'), (39.3, -11.15, 2.4, 'z', 'ext2'), (44.95, -11.0, 2.0, 'z', 'ext2'),
    (47.4, -25.1, 2.2, 'z', 'ext2'), (47.4, -16.8, 2.2, 'z', 'ext2'),
    (42.35, -40.0, 2.6, 'x', 'open'), (41.0, -47.8, 1.6, 'x', 'ext2', -1.125), (46.2, -42.55, 1.1, 'x', 'lift'),
    (47.25, -38.25, 2.4, 'z', 'double'),
    # three storey wing
    (48.5, -39.6, 0.9, 'x', 'single'), (53.9, -39.6, 1.0, 'x', 'single'), (57.25, -39.6, 1.0, 'x', 'single'),
    (57.5, -36.92, 1.0, 'x', 'single'), (60.2, -36.92, 1.0, 'x', 'single'),
    (49.6, -29.2, 1.8, 'x', 'ext2'), (54.3, -29.2, 1.8, 'x', 'ext2'), (62.0, -29.2, 1.8, 'x', 'ext2'),
    (67.05, -38.25, 1.9, 'z', 'double'), (68.10, -39.6, 1.55, 'x', 'double', None, {'split': 0.65, 'sw': -1}), (69.0, -47.85, 1.6, 'x', 'ext2', -1.125),
    # lobby: under the edge of the first floor, to the yard, and through the old outside wall
    (69.15, -37.07, 3.7, 'x', 'open', None, {'head': 2.49}), (68.42, -33.88, 2.0, 'x', 'ext2', None, {'head': 2.45, 'split': 0.58, 'sw': -1, 'thick': 0.35}),
    (74.9, -34.83, 1.5, 'z', 'open', None, {'head': 2.4}),
    # stair tower
    (75.0, -32.95, 0.8, 'z', 'single', None, {'sw': -1}), (74.0, -30.68, 1.3, 'x', 'ext', None, {'hi': 1, 'thick': 0.35}),
    # SEN wing
    (76.02, -36.28, 0.95, 'x', 'single', None, {'sw': -1}), (78.12, -36.98, 0.95, 'z', 'single', None, {'hi': 1, 'sw': -1}),      # ER.025
    (78.82, -38.40, 0.95, 'x', 'single', None, {'sw': -1}), (79.68, -36.98, 0.95, 'z', 'single', None, {'hi': 1, 'sw': 1}),       # ER.S08, ER.S07
    (77.20, -33.35, 0.95, 'z', 'single', None, {'sw': 1, 'thick': 0.3}), (79.10, -30.85, 1.0, 'x', 'single', None, {'sw': 1}),                  # ER.023 to the practical rooms and on
    (75.65, -30.70, 0.95, 'x', 'single', None, {'sw': 1}), (77.35, -28.42, 0.85, 'x', 'lift'), (76.38, -25.65, 1.05, 'x', 'single', None, {'hi': 1, 'sw': 1}),
    (80.98, -28.58, 0.95, 'x', 'single', None, {'sw': -1}), (81.62, -27.02, 0.95, 'z', 'single', None, {'hi': 1, 'sw': -1}),      # ER.S05, ER.S04
    (80.12, -25.58, 0.95, 'z', 'single', None, {'sw': 1}), (78.58, -23.95, 0.95, 'x', 'single', None, {'sw': 1}),                 # ER.S03, ER.S02
    (76.40, -11.60, 2.3, 'x', 'open', 0.5, {'head': 2.58}),        # to the link
    # 1955 school
    (37.55, -4.85, 1.6, 'z', 'ext2'), (40.8, -2.6, 0.9, 'z', 'single'), (40.8, 2.2, 0.9, 'z', 'single'),
    (44.8, 2.0, 1.6, 'z', 'double'), (46.0, -1.45, 0.9, 'x', 'single'), (47.5, 0.75, 0.9, 'x', 'single'),
    (49.7, 3.15, 1.6, 'x', 'ext2'), (48.0, 1.95, 1.6, 'z', 'double'), (52.6, 0.75, 1.0, 'x', 'single'),
    (55.6, 0.75, 1.0, 'x', 'single'), (59.0, 0.75, 0.9, 'x', 'single'), (63.5, 0.75, 0.9, 'x', 'single'),
    (63.5, -2.1, 0.8, 'x', 'single'), (60.2, -2.85, 0.8, 'x', 'single'), (68.9, 0.0, 1.0, 'x', 'single'),
    (73.42, -4.73, 0.95, 'z', 'single', None, {'sw': -1}), (69.9, -6.4, 2.0, 'x', 'ext2'), (70.0, 1.95, 1.6, 'z', 'double'),
    (74.44, 4.15, 1.1, 'x', 'single', None, {'hi': 1, 'sw': 1}), (76.63, -5.35, 0.9, 'x', 'single', None, {'hi': 1, 'sw': 1}),    # porch; passage from the link
    (77.27, -2.00, 0.9, 'z', 'single', None, {'hi': 1, 'sw': 1}), (77.27, 1.74, 0.92, 'z', 'single', None, {'sw': 1}),           # ER.S01, ER.019
    (77.27, 3.12, 0.92, 'z', 'single', None, {'sw': 1}), (81.43, 3.13, 0.9, 'z', 'single', None, {'sw': 1}),                     # ER.018, ER.017
    (79.42, 4.12, 0.9, 'x', 'single', None, {'sw': -1}), (76.46, 4.15, 0.88, 'x', 'single', None, {'sw': 1}),                    # ER.016, ER.015
]

# glazed viewing panels in internal walls: (x, z, width, axis, sill, head), heights above the floor
VIEWS = [
    (2.72, -27.8, 2.45, 'x', 1.1, 2.1), (2.72, -19.85, 2.45, 'x', 1.1, 2.1),   # technology prep to Engineering and to Construction
    (75.0, -32.25, 0.6, 'z', 0.0, 2.2),          # beside the door of the stair tower
    (76.72, -36.28, 0.35, 'x', 0.0, 2.2),        # beside the door of ER.025
    (78.15, -35.10, 1.95, 'z', 0.0, 2.2), (77.20, -31.90, 1.95, 'z', 0.0, 2.2), (77.72, -33.92, 0.9, 'x', 0.0, 2.2),        # screens of ER.023
    (75.47, -25.65, 0.7, 'x', 0.0, 2.2), (77.28, -25.65, 0.7, 'x', 0.0, 2.2),      # both sides of the corridor door ER.022 / ER.021
    (79.55, -23.95, 0.9, 'x', 0.0, 2.2),         # beside the door of ER.S02
    (73.42, -2.28, 3.85, 'z', 0.0, 2.2), (77.27, -3.53, 1.3, 'z', 1.0, 2.2),        # staff room and SEN office to the corridor of the 1955 school
    (75.92, -5.35, 0.5, 'x', 0.0, 2.2), (73.60, 4.15, 0.6, 'x', 0.0, 2.2),          # beside the doors of the passage and of the porch
]

# wall pieces inside rooms: (x0, x1, z0, z1)
INNER = [(75.15, 75.55, -2.85, -2.45), (75.00, 75.65, -0.05, 1.05)]       # pillars in ER.002b
# walls that stop below the ceiling: (thickness, foot, top, line of points or ('arc', cx, cz, r, angle, angle))
LOW = [(0.13, 0.0, 1.40, [(80.12, -22.92), (80.12, -20.70), ('arc', 81.12, -20.70, 1.0, 180, 90), ('arc', 82.80, -20.70, 1.0, 90, 0)])]      # safe space in ER.S02
# outside walls that are blank on the plan: (x0, x1, z0, z1)
BLANK = [
    (67.0, 67.4, -37.2, -28.5),                          # end wall of the three storey wing
    (68.9, 73.3, -33.8, -30.4),                          # stair tower
]
# round end of the stair tower: (centre x, centre z, outside radius, top, wall thickness), a half circle towards -x
FOOT_CIRC = [(70.55, -32.10, 1.60, 2.91, 0.35)]
SPACE_CIRC = [('ER.024', 70.55, -32.10, 1.25)]
