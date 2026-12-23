"""Downloads the models and textures of the room from Poly Haven (CC0). Usage: python3 -I fetch-assets.py"""
import json, os, hashlib, urllib.request
from concurrent.futures import ThreadPoolExecutor
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
MODELS = ["wooden_table_02", "desk_lamp_arm_01", "dirty_football", "binder_notebook",
          "stationery_supplies", "standing_picture_frame_01", "potted_plant_04", "hanging_picture_frame_01"]
TEXTURES = ["painted_plaster_wall", "rough_linen", "walnut_veneer"]
HDRIS = ["zwinger_night"]
UA = {"User-Agent": "asset-fetch/1.0"}

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()

def save(job):
    url, path, md5 = job
    root = os.path.realpath(OUT)
    full = os.path.realpath(os.path.join(root, path))
    assert full.startswith(root + os.sep), path
    if not os.path.exists(full):
        data = get(url)
        assert not md5 or hashlib.md5(data).hexdigest() == md5, "md5 " + path
        os.makedirs(os.path.dirname(full), exist_ok=True)
        open(full, "wb").write(data)
    return os.path.getsize(full)

jobs = []
for m in MODELS:
    f = json.loads(get(f"https://api.polyhaven.com/files/{m}"))["gltf"]["2k"]["gltf"]
    jobs.append((f["url"], f"{m}/{m}.gltf", f.get("md5")))
    jobs += [(v["url"], f"{m}/{k}", v.get("md5")) for k, v in f["include"].items()]
for t in TEXTURES:
    f = json.loads(get(f"https://api.polyhaven.com/files/{t}"))
    for k in ("Diffuse", "Rough", "nor_gl"):
        j = f[k]["2k"]["jpg"]
        jobs.append((j["url"], f"tex/{t}_{k}.jpg", j.get("md5")))
for h in HDRIS:
    j = json.loads(get(f"https://api.polyhaven.com/files/{h}"))["hdri"]["2k"]["hdr"]
    jobs.append((j["url"], f"hdri/{h}.hdr", j.get("md5")))
with ThreadPoolExecutor(8) as ex:
    print(len(jobs), "files,", round(sum(ex.map(save, jobs)) / 1e6), "MB")
