# Traced from Healy Partners drawings (planning file 22/302), model coords in metres.
# X = west+, Z = north+, origin grid 01/A.  Rooms are inner faces of walls.
# ROOMS: (floor, code, name, type, x0, x1, z0, z1)
# DOORS: (floor, x, z, width, axis, kind)  axis 'x' = door sits in a wall running along X (passage along Z)
#        kind: single | double | ext | ext2 | open | lift
# Floors: G = ground (FFL 28.200), F = first (32.025), S = second (35.850)

ROOMS = [
    # ---------------- GROUND FLOOR: east wing ----------------
    ('G', 'R.017', 'Engineering', 'workshop', 0.0, 7.7, -47.7, -29.1),
    ('G', 'R.018', 'Technology prep', 'prep', 0.0, 7.7, -27.7, -19.9),
    ('G', 'R.019', 'Construction studies', 'workshop', 0.0, 7.7, -19.6, -0.15),
    ('G', 'R.035', 'Corridor', 'corridor', 7.95, 10.25, -45.2, -4.65),
    ('G', 'R.036', 'Stair lobby', 'corridor', 10.25, 14.2, -13.0, -10.45),
    ('G', 'R.020', 'Fire stairs 1', 'stair', 10.5, 14.2, -10.3, -4.65),
    ('G', 'R.016', 'Fire stairs 2', 'stair', 10.5, 14.2, -47.7, -39.9),
    ('G', 'R.034', 'Corridor', 'corridor', 10.25, 14.5, -39.6, -37.15),
    ('G', 'R.034b', 'Corridor', 'corridor', 14.5, 34.4, -41.0, -37.15),
    ('G', 'R.034c', 'Corridor', 'corridor', 34.4, 39.4, -39.6, -37.15),
    ('G', 'R.015', 'Technology room', 'workshop', 14.5, 34.0, -49.2, -41.3),
    ('G', 'R.014', 'Boiler room', 'plant', 34.4, 39.3, -49.1, -44.8),
    ('G', 'R.013', 'GP room store', 'store', 34.4, 38.1, -44.6, -40.25),
    ('G', 'R.029', 'Tutor shower / changing', 'wc', 21.4, 24.1, -37.0, -33.2),
    ('G', 'R.030', 'Changing suite 1', 'changing', 24.4, 34.0, -37.0, -33.2),
    ('G', 'R.031', 'Changing suite 2', 'changing', 24.4, 34.0, -33.0, -29.05),
    ('G', 'R.003', 'Store', 'store', 34.4, 36.3, -37.0, -34.6),
    ('G', 'R.004', 'WC / changing', 'wc', 36.5, 39.3, -37.0, -34.6),
    ('G', 'R.002', 'Servery / kitchenette', 'kitchen', 34.4, 39.3, -34.4, -29.05),
    ('G', 'R.106', 'Atrium stairs', 'stair', 39.6, 45.1, -47.55, -40.0),
    ('G', 'LIFT', 'Lift', 'lift', 45.35, 47.0, -45.0, -42.65),
    ('G', 'R.010', 'Switch room', 'plant', 47.3, 49.8, -47.55, -40.2),
    ('G', 'R.009', 'Classroom', 'classroom', 50.0, 55.35, -47.55, -40.2),
    ('G', 'R.008', 'Technical graphics', 'graphics', 55.6, 66.8, -47.55, -40.2),
    ('G', 'R.033', 'Corridor', 'corridor', 39.4, 68.9, -39.65, -37.0),
    ('G', 'R.005', 'Music room', 'music', 47.3, 59.05, -36.8, -29.95),
    ('G', 'R.006', 'General classroom', 'classroom', 59.3, 66.9, -36.8, -29.95),
    ('G', 'R.007', 'Fire stairs 3', 'stair', 67.2, 70.85, -47.65, -39.75),
    ('G', 'R.038', 'Lobby', 'corridor', 67.2, 71.0, -39.5, -36.95),
    ('G', 'ER.025', 'General learning difficulties', 'sen', 71.85, 77.9, -45.6, -36.4),
    ('G', 'ER.S08', 'Practical activities room', 'sen', 78.2, 84.85, -45.6, -38.45),
    ('G', 'ER.S07', 'SEN storage / sluice', 'store', 78.2, 84.85, -38.25, -36.4),
    ('G', 'ER.026', 'Existing plant room', 'plant', 79.75, 84.85, -36.0, -31.0),
    ('G', 'R.025', 'Toilets', 'wc', 10.5, 15.8, -37.0, -33.8),
    ('G', 'R.024', 'Toilets', 'wc', 10.5, 15.8, -33.6, -29.05),
    ('G', 'R.026', 'Changing lobby', 'corridor', 16.0, 18.1, -37.0, -29.05),
    ('G', 'R.028', 'Visitor shower / changing', 'wc', 18.3, 21.2, -37.0, -33.8),
    ('G', 'R.027', 'PE tutor control room', 'office', 18.3, 24.1, -31.75, -29.05),
    ('G', 'R.023', 'First aid office', 'office', 10.5, 13.1, -27.1, -23.2),
    ('G', 'R.022', 'PE equipment store 1', 'store', 10.5, 13.1, -23.0, -18.2),
    ('G', 'R.021', 'PE equipment store 2', 'store', 10.5, 13.1, -18.0, -14.25),
]

DOORS = [
    ('G', 7.82, -43.45, 1.0, 'z', 'single'),     # engineering -> corridor
    ('G', 7.82, -32.4, 1.6, 'z', 'double'),      # engineering double door
    ('G', 9.1, -45.25, 1.8, 'x', 'ext2'),        # corridor south end -> pitch access
    ('G', 9.1, -37.1, 2.2, 'x', 'double'),       # cross-corridor fire doors
    ('G', 9.1, -13.5, 2.2, 'x', 'double'),       # cross-corridor fire doors (north)
    ('G', 9.1, -4.65, 1.7, 'x', 'ext2'),         # corridor north end exterior doors
    ('G', 10.25, -38.4, 2.4, 'z', 'open'),       # corridor junction
    ('G', 12.3, -47.85, 1.8, 'x', 'ext2'),       # fire stairs 2 exit to pitch
    ('G', 13.25, -39.75, 0.95, 'x', 'single'),   # fire stairs 2 door
    ('G', 19.05, -41.15, 1.0, 'x', 'single'),    # technology room door
    ('G', 31.5, -41.15, 1.0, 'x', 'single'),     # technology room door 2
    ('G', 37.9, -49.3, 1.6, 'x', 'ext2'),        # boiler room external doors
    ('G', 36.4, -40.0, 1.0, 'x', 'single'),      # GP room store
    ('G', 24.7, -37.05, 0.95, 'x', 'single'),    # changing suite 1
    ('G', 24.35, -31.0, 0.95, 'z', 'single'),    # changing suite 2 from tutor room side
    ('G', 22.75, -37.05, 0.9, 'x', 'single'),    # tutor shower
    ('G', 35.4, -37.05, 0.9, 'x', 'single'),     # store
    ('G', 37.9, -37.05, 0.9, 'x', 'single'),     # WC / changing
    ('G', 39.35, -31.5, 1.2, 'z', 'single'),     # servery -> counter/atrium
    ('G', 34.2, -31.0, 1.0, 'z', 'single'),      # changing suite 2 -> servery side
    ('G', 39.4, -38.4, 2.3, 'z', 'double'),      # cross-corridor doors to atrium
    ('G', 42.4, -40.0, 2.6, 'x', 'open'),        # atrium stair landing from corridor
    ('G', 42.6, -47.6, 1.0, 'x', 'ext'),         # atrium stair exit to south terrace (LGF)
    ('G', 47.3, -38.35, 2.4, 'z', 'double'),     # cross-corridor doors
    ('G', 48.5, -40.2, 0.9, 'x', 'single'),      # switch room
    ('G', 53.9, -40.2, 1.0, 'x', 'single'),      # R.009
    ('G', 56.2, -40.2, 1.0, 'x', 'single'),      # tech graphics
    ('G', 46.2, -42.6, 1.1, 'x', 'lift'),        # lift door
    ('G', 68.9, -47.75, 1.8, 'x', 'ext2'),       # fire stairs 3 exit (LGF)
    ('G', 68.55, -39.7, 0.95, 'x', 'single'),    # fire stairs 3 door
    ('G', 67.05, -38.25, 1.9, 'z', 'double'),    # corridor -> lobby R.038
    ('G', 79.0, -38.35, 0.9, 'z', 'single'),     # practical activities -> sluice side
    ('G', 79.9, -36.35, 0.9, 'x', 'single'),     # sluice
    ('G', 76.6, -36.35, 1.0, 'x', 'single'),     # GLD room
    ('G', 78.2, -40.6, 1.0, 'z', 'single'),      # practical activities
    ('G', 14.5, -38.0, 1.8, 'z', 'open'),        # corridor widening
    ('G', 7.82, -15.1, 1.0, 'z', 'single'),      # construction studies door
    ('G', 5.6, -19.75, 1.6, 'x', 'double'),      # tech prep <-> construction studies
    ('G', -0.2, -13.6, 1.8, 'z', 'ext2'),        # construction studies external doors (east)
    ('G', -0.2, -30.3, 1.0, 'z', 'ext'),         # engineering external door (east)
    ('G', -0.2, -26.5, 1.0, 'z', 'ext'),         # tech prep external door (east)
    ('G', 10.25, -11.7, 2.4, 'z', 'open'),       # corridor -> stair lobby
    ('G', 12.3, -10.4, 3.4, 'x', 'open'),        # lobby -> stairs 1
    ('G', 13.1, -21.1, 1.6, 'z', 'double'),      # PE store 1 -> hall
    ('G', 13.1, -15.8, 1.6, 'z', 'double'),      # PE store 2 -> hall
    ('G', 17.2, -29.05, 1.2, 'x', 'single'),     # changing lobby -> hall
    ('G', 16.0, -36.0, 1.0, 'z', 'single'),      # toilets 25 from lobby
    ('G', 16.0, -31.5, 1.0, 'z', 'single'),      # toilets 24 from lobby
    ('G', 17.05, -37.05, 1.4, 'x', 'open'),      # corridor -> changing lobby
    ('G', 10.25, -25.2, 0.9, 'z', 'single'),     # first aid from corridor
    ('G', 20.2, -12.95, 1.9, 'x', 'ext2'),       # hall north doors to portico
]
STAIRS = [
    # (floor_from, x0, x1, z0, z1, type, info)
    ('G', 10.5, 14.2, -47.7, -39.9, 'U', {'axis': 'z', 'start': (11.3, -42.6), 'flights': 2}),
    ('G', 10.5, 14.2, -10.3, -4.65, 'U', {'axis': 'z', 'start': (11.3, -10.0), 'flights': 2}),
]
