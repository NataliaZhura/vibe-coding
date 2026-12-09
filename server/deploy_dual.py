"""Run as root on the existing server after running test_lead_server.py."""
from pathlib import Path
import datetime
import hashlib
import os
import shutil
import subprocess
import time

target = Path('/opt/vibe-leads/lead_server.py')
env = Path('/etc/vibe-leads.env')
source = Path(__file__).with_name('lead_server.py')
expected = '19e2ba0a347cf86adf54f537295c94ae08087e18a13cb0d565a465d8c4afb407'
if hashlib.sha256(target.read_bytes()).hexdigest() != expected:
    raise SystemExit('Server code changed; review before deploying')
compile(source.read_text(encoding='utf-8'), str(source), 'exec')
backup = target.parent / 'backups' / ('dual-' + datetime.datetime.now().strftime('%Y%m%d-%H%M%S'))
backup.mkdir(parents=True, mode=0o700)
os.chmod(backup, 0o700)
shutil.copy2(target, backup / 'lead_server.py')
shutil.copy2(env, backup / 'vibe-leads.env')
os.chmod(backup / 'vibe-leads.env', 0o600)
lines = env.read_text().splitlines()
lines = [line for line in lines if not line.startswith('LEAD_ORIGINS=')]
lines.append('LEAD_ORIGINS="https://zhuna77.ru https://nataliazhura.github.io"')
try:
    env.write_text('\n'.join(lines) + '\n')
    os.chmod(env, 0o600)
    shutil.copyfile(source, target)
    os.chmod(target, 0o644)
    subprocess.run(['systemctl', 'restart', 'vibe-leads'], check=True)
    time.sleep(2)
    subprocess.run(['systemctl', 'is-active', '--quiet', 'vibe-leads'], check=True)
except Exception:
    shutil.copy2(backup / 'lead_server.py', target)
    shutil.copy2(backup / 'vibe-leads.env', env)
    subprocess.run(['systemctl', 'restart', 'vibe-leads'], check=True)
    raise
print('Active. Backup:', backup)
