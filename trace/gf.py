# GROUND FLOOR (FFL 28.200 = 0.0).  Model metres: X west+, Z north+, origin grid 01/A.
# FOOT: building outline pieces (outer faces).  Walls = FOOT - SPACES - OPENINGS.
# SPACE: [code, name, type, x0, x1, z0, z1, (floor offset)]

FOOT = [
    (-0.45, 8.10, -48.00, 0.20, 3.825, 'none'),      # east wing (FF above)
    (8.10, 10.25, -47.30, -4.20, 3.825, 'none'),     # corridor (its south end stands back between the walls beside it, on both floors)
    (8.10, 8.20, -48.00, -47.30, 3.825, 'none'), (10.05, 10.25, -48.00, -47.30, 3.825, 'none'),     # the ends of those walls
    (10.25, 14.75, -48.00, -4.20, 3.825, 'none'),    # core column
    (14.30, 39.60, -49.60, -29.00, 3.825, 'none'),   # south wing + changing block
    (14.05, 39.80, -49.60, -48.00, 3.825, 'none'),   # its returns, south of the walls beside it
    (13.10, 39.60, -29.40, -12.85, 3.825, 'none'),   # GP hall
    (39.20, 47.60, -48.00, -14.00, 3.825, 'none'),   # atrium + stairs
    (39.20, 45.20, -14.40, -6.80, 4.30, 'none'),     # entrance hall R.037 (pitched roof: 52-newroofs.js)
    (38.95, 39.20, -12.85, -6.80, 4.30, 'none'),     # its road-side wall, clear of the hall
    (47.00, 67.25, -48.00, -28.80, 3.825, 'none'),   # three storey wing
    (67.00, 71.35, -48.00, -37.10, 3.825, 'none'),   # its fire stairs 3 and the lobby in front of them
    (67.00, 74.80, -37.10, -33.70, 2.91, 'none'),    # lobby and passage to the old building
    (71.35, 85.30, -45.95, -36.00, 2.91, 'none'),    # SEN wing (existing): classrooms, then the long body
    (74.60, 85.50, -36.20, -11.35, 2.91, 'none'),
    (70.55, 75.10, -33.70, -30.50, 2.91, 'none'),    # stair tower (existing), its round end is in FOOT_CIRC
    (74.30, 81.20, -11.60, -7.10, 3.40, 'flat'),     # link ER.020
    (37.30, 45.20, -6.85, 4.50, 4.60, 'old55'),      # 1955 east cross wing
    (45.20, 75.00, -6.85, 1.06, 4.20, 'old55'),      # 1955 main range
    (45.20, 73.00, 1.00, 3.46, 3.45, 'flat'),        # 1955 north lean-to corridor
    (73.00, 82.30, -8.30, 2.90, 3.60, 'flat'),       # west wing (SEN office, parents)
    (73.00, 84.00, 2.45, 6.90, 3.55, 'flat'),        # visitor WCs block (z0 2.70 left the corridor ER.018 open to the outside past x 82.3)
]

SPACES = [
    # ---------- east wing ----------
    ('R.017', 'Engineering', 'workshop', 0.05, 7.65, -47.45, -27.90),
    ('R.018', 'Technology prep', 'prep', 0.05, 7.65, -27.60, -20.00),
    ('R.019', 'Construction studies', 'workshop', 0.05, 7.65, -19.70, -0.10),
    ('R.035', 'Corridor', 'corridor', 7.95, 10.25, -44.00, -4.60),
    ('R.035p', 'Porch', 'porch', 8.00, 10.25, -47.05, -44.20),     # lobby between two pairs of doors; open recess beyond (plan: PITCH ACCESS)
    # ---------- core column ----------
    ('R.016', 'Fire stairs 2', 'stair', 10.55, 14.20, -47.40, -39.85),
    ('R.034', 'Corridor', 'corridor', 10.25, 14.55, -39.55, -37.15),
    ('R.025', 'Boys toilets', 'wc', 10.55, 15.60, -36.90, -33.25),     # plan: basins back to back on the partition; the entrances are open, no doors
    ('R.024', 'Girls toilets', 'wc', 10.55, 15.60, -32.95, -29.20),
    ('R.035h', 'Hall lobby', 'corridor', 10.25, 13.00, -28.95, -27.20),   # open to the corridor
    ('R.023', 'First aid office', 'office', 10.55, 13.00, -26.95, -23.35),
    ('R.022', 'PE equipment store 1', 'store', 10.55, 13.00, -23.05, -18.35),   # both stores open to the hall only
    ('R.021', 'PE equipment store 2', 'store', 10.55, 13.00, -18.10, -13.30),
    ('R.036', 'Stair lobby', 'corridor', 10.25, 14.30, -13.00, -10.70),
    ('R.020', 'Fire stairs 1', 'stair', 10.55, 14.30, -10.70, -4.60),
    # ---------- south wing ----------
    ('R.034b', 'Corridor', 'corridor', 14.55, 33.95, -41.05, -37.15),
    ('R.034c', 'Corridor', 'corridor', 33.95, 39.60, -39.50, -37.15),
    ('R.015', 'Technology room', 'workshop', 14.50, 33.95, -49.20, -41.40),
    ('R.014', 'Boiler room', 'plant', 34.35, 39.15, -49.20, -44.70),
    ('R.013', 'GP room store', 'store', 34.25, 39.25, -44.30, -39.80),
    ('R.013h', 'Hoist cupboard', 'store', 38.45, 39.25, -41.10, -39.80),
    ('R.026', 'Changing lobby', 'corridor', 15.85, 18.20, -37.15, -29.20),     # open to the corridor
    ('R.026n', 'Drinking water', 'corridor', 14.95, 15.85, -34.00, -32.15),     # niche between the two toilets
    ('R.028', 'Visitor shower / changing', 'wc', 18.45, 21.10, -36.90, -33.45),
    ('R.029', 'Tutor shower / changing', 'wc', 21.40, 24.00, -36.90, -33.45),
    ('R.027', 'PE tutor control room', 'office', 18.50, 22.35, -31.45, -29.20),
    ('R.027l', 'Changing lobby', 'corridor', 18.20, 26.05, -33.15, -31.70),
    ('R.030', 'Changing suite 1', 'changing', 24.30, 33.90, -36.90, -33.20),
    ('R.031', 'Changing suite 2', 'changing', 26.35, 33.90, -32.90, -29.20),
    ('R.031l', 'Changing suite 2 entrance', 'changing', 22.65, 26.35, -31.40, -29.20),     # open to the suite
    ('R.003', 'Store', 'store', 34.25, 36.50, -36.85, -34.50),
    ('R.004', 'WC / changing', 'wc', 36.70, 39.25, -36.85, -34.50),
    ('R.002', 'Servery / kitchenette', 'kitchen', 34.25, 39.25, -34.40, -29.20),
    # ---------- hall ----------
    ('R.032', 'GP hall', 'hall', 13.30, 39.25, -28.90, -13.30),
    # ---------- atrium & entrance ----------
    ('R.001a', 'Dining & servery counter', 'atrium', 39.60, 47.15, -37.10, -28.90),
    ('R.001', 'Atrium & student social space', 'atrium', 39.60, 47.15, -28.90, -14.40),
    ('R.037', 'Entrance hall', 'lobby', 39.55, 44.75, -14.00, -6.80),
    # ---------- three storey wing ----------
    ('R.106', 'Atrium stairs', 'stair', 39.60, 45.00, -47.55, -40.00),
    ('LIFT', 'Lift', 'lift', 45.30, 47.05, -44.90, -43.00),
    ('R.106r', 'Lower lift lobby', 'lobby', 45.30, 47.15, -47.55, -45.20, -1.125),   # behind the lift, entered from the yard at the lower level
    ('R.033l', 'Lift lobby', 'corridor', 45.00, 47.15, -42.65, -39.50),
    ('R.010', 'Switch room', 'plant', 47.40, 49.70, -47.55, -39.75, -1.125),   # plan: entered from the lower yard only, so at the lower level
    ('R.009', 'Classroom', 'classroom', 50.00, 54.95, -47.55, -39.75),
    ('R.008', 'Technical graphics', 'graphics', 55.30, 66.75, -47.55, -39.75),
    ('R.033', 'Corridor', 'corridor', 45.00, 67.20, -39.50, -37.10),
    ('R.033e', 'Corridor', 'corridor', 39.60, 45.00, -40.00, -37.10),
    ('R.005', 'Music room', 'music', 47.40, 58.90, -36.80, -29.20),
    ('R.006', 'General classroom', 'classroom', 59.20, 66.75, -36.80, -29.20),
    ('R.007', 'Fire stairs 3', 'stair', 67.20, 70.85, -47.65, -39.75),
    ('R.038', 'Lobby', 'corridor', 67.20, 71.00, -39.45, -37.15),
    ('R.038b', 'Lobby', 'corridor', 67.30, 71.00, -37.00, -34.05),     # lower ceiling: the link of the first floor is above it
    ('R.038c', 'Passage', 'corridor', 71.00, 74.75, -35.60, -34.05),
    # ---------- SEN wing (existing, refurbished) ----------
    ('ER.025', 'General learning difficulties', 'sen', 71.80, 77.90, -45.60, -36.40),
    ('ER.S08', 'Practical activities room', 'sen', 78.20, 84.85, -45.60, -38.45),
    ('ER.S07', 'SEN storage / sluice', 'store', 78.20, 84.85, -38.25, -36.40),
    ('ER.023', 'Stair hall', 'corridor', 75.10, 79.50, -36.10, -31.60),
    ('ER.026', 'Plant room', 'plant', 79.75, 84.85, -36.10, -31.20),
    ('ER.024', 'Stairs', 'stair', 70.55, 74.90, -33.35, -30.85),
    ('ER.022', 'Corridor', 'corridor', 75.10, 77.75, -27.90, -16.00),
    ('ER.022r', 'Ramp', 'ramp', 75.10, 77.75, -16.00, -11.50),
    ('ER.022b', 'Corridor', 'corridor', 75.10, 76.20, -31.40, -27.90),
    ('ERLIFT', 'Lift', 'lift', 76.40, 77.75, -30.90, -28.10),
    ('ER.S06', 'Lobby', 'corridor', 77.95, 79.75, -31.00, -23.30),
    ('ER.S05', 'SEN accessible WC', 'wc', 79.95, 84.85, -31.00, -29.30),
    ('ER.S04', 'SEN assisted shower', 'wc', 79.95, 84.85, -29.10, -26.50),
    ('ER.S03', 'SEN multi-sensory room', 'sensory', 79.95, 84.85, -26.30, -23.10),
    ('ER.S02', 'SEN base class & safe space', 'sen', 77.95, 84.85, -22.90, -11.90),
    ('ER.020', 'Link corridor', 'ramp', 74.80, 80.80, -11.50, -7.40),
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
    ('ER.002', 'Corridor', 'corridor', 45.00, 73.60, 1.06, 2.83, 0.6),
    ('ER.002b', 'Corridor', 'corridor', 73.60, 77.10, -6.80, 3.00, 0.6),
    ('ER.S01', 'SEN office', 'office', 77.30, 81.50, -7.10, -1.40, 0.6),
    ('ER.019', 'Parents room', 'office', 77.30, 81.50, -1.20, 2.50, 0.6),
    ('ER.018', 'Corridor', 'corridor', 75.60, 83.50, 2.70, 4.30, 0.6),
    ('ER.001', 'Staff & SEN entrance', 'lobby', 73.20, 75.40, 3.00, 6.30, 0.6),
    ('ER.015', 'Visitors WC', 'wc', 75.60, 78.60, 4.50, 6.30, 0.6),
    ('ER.016', 'Visitors WC', 'wc', 78.80, 81.40, 4.50, 6.30, 0.6),
    ('ER.017', 'Visitors WC', 'wc', 81.60, 83.50, 4.50, 6.30, 0.6),
]

# DOORS: (x, z, width, axis, kind[, floor level or None[, 'hi']])  axis 'x' = wall runs along X (you pass in Z);
# 'hi' = hinged at the end with the higher coordinate, as drawn on the plan (otherwise at the lower one)
# pieces of wall that stand inside a room: (x0, x1, z0, z1[, height of the top[, 'panels': parked panels of a movable wall]])
INNER = [
    (6.75, 7.65, -16.30, -16.10), (58.25, 58.90, -33.65, -33.45),         # end walls of the timber racks (Construction Studies) and of the tall units (music)
    (14.00, 14.95, -34.27, -31.93), (14.95, 15.60, -34.27, -34.00), (14.95, 15.60, -32.15, -31.93),     # duct and niche between the toilets
    (17.95, 18.20, -37.15, -35.40),                                       # nib at the changing lobby
    (24.32, 26.05, -33.45, -33.20), (26.05, 26.35, -34.52, -33.20),       # suite 1: entrance wall and privacy wall
    (24.05, 24.32, -29.80, -29.20),                                       # suite 2: nib beside the hall door
    (31.00, 31.30, -36.90, -35.65), (31.00, 31.30, -34.45, -33.20), (31.00, 31.30, -32.90, -31.65), (31.00, 31.30, -30.33, -29.20),     # in front of the showers
    (38.25, 39.25, -41.35, -41.10), (38.25, 38.45, -41.10, -39.80),       # hoist cupboard in the hall store
    (39.55, 39.70, -14.00, -12.80),                                       # entrance hall: thick end of the wall to the hall
    (45.00, 45.30, -42.65, -42.10),                                       # atrium stairs, end of the wall to the lift
    (39.60, 45.00, -46.00, -45.90, 1.80),                                 # atrium stairs: glazed screen with two doors under the half landing
    (39.60, 40.85, -25.00, -24.70, 3.00), (40.60, 40.85, -24.70, -24.10, 3.00),     # movable wall between hall and atrium: bays for the parked panels
    (39.60, 40.85, -17.45, -17.15, 3.00), (40.60, 40.85, -18.05, -17.45, 3.00),
    (39.62, 40.58, -24.69, -24.12, 3.00, 'panels'), (39.62, 40.58, -18.03, -17.46, 3.00, 'panels'),
]
DOORS = [
    # east wing
    (3.0, -47.95, 1.8, 'x', 'ext2'), (-0.2, -29.0, 1.0, 'z', 'ext'), (-0.2, -13.7, 1.8, 'z', 'ext2'),
    (7.80, -43.41, 1.0, 'z', 'single'), (7.87, -32.6, 1.0, 'z', 'single', None, 'hi'), (5.6, -27.8, 1.75, 'x', 'double', None, {'sw': -1}),   # Engineering to its prep room
    (5.6, -19.85, 1.75, 'x', 'double', None, {'sw': 1}), (7.80, -14.97, 1.0, 'z', 'single'),
    (9.17, -44.10, 1.75, 'x', 'double', None, {'split': 0.58, 'sw': -1}), (9.17, -47.18, 1.65, 'x', 'ext2'), (9.10, -35.95, 2.3, 'x', 'double'), (9.10, -14.10, 2.3, 'x', 'double'),     # held open
    (9.17, -4.4, 1.8, 'x', 'ext2'),
    # core column
    (12.4, -48.05, 1.6, 'x', 'ext2', -1.125), (13.22, -39.70, 1.55, 'x', 'double', None, {'split': 0.37}),
    (15.74, -34.90, 1.05, 'z', 'open'), (15.74, -31.25, 1.13, 'z', 'open'),     # toilets, off the changing lobby
    (10.4, -26.25, 1.0, 'z', 'single'),
    (13.15, -21.08, 1.77, 'z', 'double', None, {'sw': 1}), (13.15, -15.93, 1.81, 'z', 'double', None, {'sw': 1}),
    # south wing
    (19.28, -41.2, 1.0, 'x', 'single'), (31.43, -41.2, 1.0, 'x', 'single', None, 'hi'),
    (37.9, -49.4, 1.6, 'x', 'ext2'), (36.0, -39.65, 2.05, 'x', 'double'), (38.35, -40.48, 0.95, 'z', 'single', None, {'hi': 1, 'sw': -1}),     # hall store, hoist cupboard
    (16.95, -29.05, 1.83, 'x', 'double', None, {'sw': -1}),
    (20.44, -33.3, 1.0, 'x', 'single', None, 'hi'), (22.03, -33.3, 1.05, 'x', 'single'), (21.65, -31.58, 1.0, 'x', 'single', None, 'hi'),     # off the changing lobby
    (24.89, -37.03, 1.0, 'x', 'single'), (25.5, -33.3, 1.0, 'x', 'single', None, 'hi'),     # suite 1: corridor, lobby
    (23.18, -31.55, 1.0, 'x', 'single'), (23.28, -29.05, 1.0, 'x', 'single', None, {'sw': 1}),     # suite 2: lobby, hall
    (35.85, -37.0, 1.0, 'x', 'single', None, 'hi'), (35.87, -34.45, 1.1, 'x', 'open'), (36.6, -35.24, 0.9, 'z', 'single', None, {'hi': 1, 'sw': 1}),     # R.004 is entered from R.003
    (39.42, -30.43, 1.05, 'z', 'single', None, 'hi'), (38.40, -38.33, 2.3, 'z', 'double', None, {'sw': -1}),
    # hall
    (13.15, -28.07, 1.6, 'z', 'double', None, {'split': 0.57, 'sw': -1}), (39.42, -26.72, 2.25, 'z', 'double', None, {'sw': 1}), (39.42, -16.03, 1.05, 'z', 'single', None, {'sw': 1}),
    (39.42, -21.075, 7.25, 'z', 'open', None, {'head': 3.0}),     # movable wall, drawn parked in its bays on the atrium side
    (20.4, -13.02, 1.8, 'x', 'ext2'), (32.1, -13.02, 2.0, 'x', 'ext2'),
    # atrium / entrance
    (42.17, -14.2, 2.25, 'x', 'double', None, {'sw': 1, 'top': 3.1}), (39.3, -11.15, 2.4, 'z', 'ext2'), (44.95, -11.0, 2.0, 'z', 'ext2'),
    (47.4, -25.1, 2.2, 'z', 'ext2'), (47.4, -16.8, 2.2, 'z', 'ext2'),
    (42.35, -40.0, 2.6, 'x', 'open'), (41.0, -47.8, 1.6, 'x', 'ext2', -1.125), (46.15, -42.82, 1.15, 'x', 'lift'),
    (40.34, -45.95, 1.0, 'x', 'single', -1.125, {'sw': -1}), (44.2, -45.95, 1.0, 'x', 'single', -1.125, {'hi': 1, 'sw': -1}),     # lower level
    (46.15, -45.05, 1.15, 'x', 'lift', -1.125), (46.25, -47.75, 1.0, 'x', 'ext', -1.125, 'hi'),
    (48.30, -38.30, 2.4, 'z', 'double', None, {'sw': 1}),
    # three storey wing
    (48.53, -47.75, 1.05, 'x', 'ext', -1.125), (53.87, -39.62, 1.0, 'x', 'single', None, 'hi'), (57.26, -39.62, 1.0, 'x', 'single'),
    (57.37, -36.95, 1.0, 'x', 'single', None, 'hi'), (60.39, -36.95, 1.0, 'x', 'single'),
    (49.6, -29.2, 1.8, 'x', 'ext2'), (54.3, -29.2, 1.8, 'x', 'ext2'), (62.0, -29.2, 1.8, 'x', 'ext2'),
    (66.05, -38.30, 2.4, 'z', 'double', None, {'sw': 1}), (68.10, -39.6, 1.55, 'x', 'double', None, {'split': 0.65, 'sw': -1}), (69.0, -47.85, 1.6, 'x', 'ext2', -1.125),
    # lobby: under the edge of the first floor, to the yard, and through the old outside wall
    (69.15, -37.07, 3.7, 'x', 'open', None, {'head': 2.49}), (68.42, -33.88, 2.0, 'x', 'ext2', None, {'head': 2.45, 'split': 0.58, 'sw': -1, 'thick': 0.35}),
    (74.9, -34.83, 1.5, 'z', 'open', None, {'head': 2.4}),
    # stair tower
    (75.0, -32.95, 0.8, 'z', 'single', None, {'sw': -1}), (74.0, -30.68, 1.3, 'x', 'ext', None, {'hi': 1, 'thick': 0.35}),
    # SEN wing
    (76.6, -36.25, 1.0, 'x', 'single'), (79.9, -36.32, 0.9, 'x', 'single'),
    (78.05, -40.6, 1.0, 'z', 'single'), (78.0, -38.35, 0.9, 'z', 'single'),
    (76.5, -31.5, 1.3, 'x', 'open'), (77.85, -26.0, 1.0, 'z', 'single'), (76.3, -29.5, 1.0, 'z', 'lift'),
    (80.8, -31.1, 0.9, 'x', 'single'), (79.8, -27.8, 0.9, 'z', 'single'), (80.6, -26.4, 0.9, 'x', 'single'),
    (77.85, -24.5, 1.0, 'z', 'single'), (77.85, -19.0, 1.0, 'z', 'single'), (74.55, -9.7, 1.0, 'z', 'ext', 0.45),
    (74.55, -25.0, 1.8, 'z', 'ext2'), (85.6, -19.0, 1.8, 'z', 'ext2'), (76.5, -11.6, 1.6, 'x', 'double'),
    # 1955 school
    (37.55, -4.85, 1.6, 'z', 'ext2'), (40.8, -2.6, 0.9, 'z', 'single'), (40.8, 2.2, 0.9, 'z', 'single'),
    (44.8, 2.0, 1.6, 'z', 'double'), (46.0, -1.45, 0.9, 'x', 'single'), (47.5, 0.75, 0.9, 'x', 'single'),
    (49.7, 3.15, 1.6, 'x', 'ext2'), (48.0, 1.95, 1.6, 'z', 'double'), (52.6, 0.75, 1.0, 'x', 'single'),
    (55.6, 0.75, 1.0, 'x', 'single'), (59.0, 0.75, 0.9, 'x', 'single'), (63.5, 0.75, 0.9, 'x', 'single'),
    (63.5, -2.1, 0.8, 'x', 'single'), (60.2, -2.85, 0.8, 'x', 'single'), (68.9, 0.0, 1.0, 'x', 'single'),
    (73.45, -3.2, 1.0, 'z', 'single'), (69.9, -6.4, 2.0, 'x', 'ext2'), (70.0, 1.95, 1.6, 'z', 'double'),
    (74.25, 4.6, 1.0, 'z', 'single'), (74.3, 6.6, 1.0, 'x', 'ext'), (77.2, -4.5, 1.0, 'z', 'single'),
    (77.2, 1.0, 0.9, 'z', 'single'), (77.1, 4.4, 0.9, 'x', 'single'), (79.7, 4.4, 0.9, 'x', 'single'),
    (82.6, 4.4, 0.9, 'x', 'single'), (76.0, -7.1, 1.7, 'x', 'open'),
]

# glazed viewing panels in internal walls: (x, z, width, axis, sill, head), heights above the floor
VIEWS = [
    (2.72, -27.8, 2.45, 'x', 1.1, 2.1), (2.72, -19.85, 2.45, 'x', 1.1, 2.1),   # technology prep to Engineering and to Construction
    (19.42, -31.58, 1.8, 'x', 0.95, 2.1), (18.33, -30.85, 1.05, 'z', 0.95, 2.1), (20.37, -29.05, 2.7, 'x', 0.95, 2.1),   # PE tutor's room to the lobbies and the hall (heights assumed)
    (39.42, -32.95, 1.85, 'z', 0.95, 2.25, {'hatch': 1}),                    # servery hatch with a roller shutter
    (40.32, -14.2, 1.42, 'x', 0.05, 3.1), (44.0, -14.2, 1.4, 'x', 0.05, 3.1),     # glazed screen between atrium and entrance hall
    (42.27, -45.95, 2.8, 'x', -1.075, 1.5),                                  # lower screen of the atrium stairs
    (75.0, -32.25, 0.6, 'z', 0.0, 2.2),          # beside the door of the stair tower
]

# outside walls that are blank on the plan: (x0, x1, z0, z1)
BLANK = [
    (67.0, 67.4, -37.2, -28.5),                          # end wall of the three storey wing
    (68.9, 73.3, -33.8, -30.4),                          # stair tower
    (14.0, 14.1, -49.7, -47.9), (39.7, 39.9, -49.7, -47.9),     # returns of the south wing
]
# round end of the stair tower: (centre x, centre z, outside radius, top, wall thickness), a half circle towards -x
FOOT_CIRC = [(70.55, -32.10, 1.60, 2.91, 0.35)]
SPACE_CIRC = [('ER.024', 70.55, -32.10, 1.25)]
