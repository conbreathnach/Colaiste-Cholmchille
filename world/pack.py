"""Write the grids the website reads (see readGrid in src/05-world-data.js)."""
import numpy as np, struct
def write_grid(path, a, x0, z0, dx, dz, scale=1.0, offset=0.0, bytes_=2):
    """a[j, i] = value at x0 + i*dx, z0 + j*dz (model metres). Stored as round((a - offset) / scale)."""
    lim = 32767 if bytes_ == 2 else 127
    q = np.clip(np.round((np.asarray(a, float) - offset) / scale), -lim, lim).astype(np.int64)
    p = q.copy(); p[:, 1:] -= q[:, :-1]; p[1:, :] -= q[:-1, :]; p[1:, 1:] += q[:-1, :-1]
    head = b'GRD1' + struct.pack('<ii6fi', q.shape[1], q.shape[0], x0, z0, dx, dz, scale, offset, bytes_)
    if bytes_ == 2: u = (p & 0xffff).astype(np.uint16); body = (u & 255).astype(np.uint8).tobytes() + (u >> 8).astype(np.uint8).tobytes()
    else: body = (p & 255).astype(np.uint8).tobytes()
    open(path, 'wb').write(head + body); return q
