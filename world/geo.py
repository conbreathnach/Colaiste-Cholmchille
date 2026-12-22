"""Model axes <-> national grid <-> latitude/longitude. Same numbers as GEO in src/05-world-data.js."""
import math
from pyproj import Transformer
PHI, X0, Z0, E0, N0 = 0.16596755, 62.2346, -36.0066, 507200.0, 722432.0
C, S = math.cos(PHI), math.sin(PHI)
_to = Transformer.from_crs(4326, 2157, always_xy=True); _fr = Transformer.from_crs(2157, 4326, always_xy=True)
def itm_to_model(E, N): return X0 - C * (E - E0) - S * (N - N0), Z0 - S * (E - E0) + C * (N - N0)
def model_to_itm(x, z): return E0 - C * (x - X0) - S * (z - Z0), N0 - S * (x - X0) + C * (z - Z0)
def ll_to_model(lon, lat): return itm_to_model(*_to.transform(lon, lat))      # numbers or numpy arrays
def model_to_ll(x, z): return _fr.transform(*model_to_itm(x, z))              # -> lon, lat
NEAR = (-2350, 2450, -2420, 2380)      # x0, x1, z0, z1 of the detailed square
