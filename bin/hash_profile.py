#!/usr/bin/env python3
import hashlib, json, sys
from pathlib import Path

if len(sys.argv) != 2:
    print("usage: hash_profile.py data/user_profiles.sample.json")
    raise SystemExit(1)

path = Path(sys.argv[1])
data = json.loads(path.read_text(encoding='utf-8'))
for entry in data.get('profiles', []):
    profile = entry.get('profile', {})
    body = {k:v for k,v in profile.items() if k != 'hashes'}
    raw = json.dumps(body, sort_keys=True, separators=(',', ':')).encode()
    profile_hash = 'sha256:' + hashlib.sha256(raw).hexdigest()
    profile.setdefault('hashes', {})['profile_hash'] = profile_hash
path.write_text(json.dumps(data, indent=2), encoding='utf-8')
print(f'updated {path}')
