"""Prepares the bridge photo as a backdrop for the Blender render: dusk tone, extended sky and lights with more range. Usage: Blender -b --factory-startup -P make-view.py"""
import bpy, os, numpy as np
A = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "photo"))
W, H, UP = 2800, 1394, 620
i = bpy.data.images.load(f"{A}/triana-cesar-ruiz.jpg"); i.scale(W, H)
p = np.array(i.pixels[:], dtype=np.float32).reshape(H, W, 4)[..., :3]          # row 0 = bottom
lin = np.where(p <= .04045, p / 12.92, ((p + .055) / 1.055) ** 2.4)
lum = (lin @ np.array([.2126, .7152, .0722], dtype=np.float32))[..., None]
lin = lum + (lin - lum) * .80                                                  # less yellow
lin *= np.array([1.0, .87, .70], dtype=np.float32) * (lum > .25) + (1 - (lum > .25)) * np.array([1, .95, 1.12], dtype=np.float32)
y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
k = np.clip(1 - lum / .06, 0, 1)                                               # shadows only
sky = np.clip((y - .60) / .15, 0, 1)
lin = lin + k * (sky * np.array([.020, .017, .062], dtype=np.float32) + (1 - sky) * np.array([.001, .003, .010], dtype=np.float32))
lin *= 1 + 5.0 * np.clip(lum - .55, 0, 1) ** 1.5 * (y > .70) + 1.2 * np.clip(lum - .5, 0, 1)  # street lights
top = np.median(lin[-60:], axis=(0, 1)); t = np.linspace(0, 1, UP, dtype=np.float32)[:, None, None]
ext = top * (1 - t) + np.array([.016, .024, .085], dtype=np.float32) * t
ext = np.repeat(ext, W, 1) + np.random.default_rng(1).normal(0, .0012, (UP, W, 1)).astype(np.float32)
b = 200; m = np.linspace(0, 1, b, dtype=np.float32)[:, None, None]             # blends the top edge
dark = np.clip(1 - lum[-b:] / .08, 0, 1); lin[-b:] = lin[-b:] * (1 - m * dark) + top * m * dark
out = np.ones((H + UP, W, 4), dtype=np.float32); out[:H, :, :3] = np.clip(lin, 0, None); out[H:, :, :3] = np.clip(ext, 0, None)
out[..., :3] = out[..., :3] ** 1.22                                            # more contrast: night
o = bpy.data.images.new("v", W, H + UP, float_buffer=True); o.pixels.foreach_set(out.ravel()); o.filepath_raw = f"{A}/triana-fondo.exr"; o.file_format = "OPEN_EXR"; o.save()
print("BACKDROP", out.shape)
