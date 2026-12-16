# Melron field tools

Offline field troubleshooters, built by Marc.

- Crushers: https://marcaroniii.github.io/crusher-troubleshooter/
- Motors, starters & VFDs: https://marcaroniii.github.io/crusher-troubleshooter/motors.html

Open a link once with signal, then add it to the home screen (iPhone: Safari > Share >
Add to Home Screen; Android: Chrome > menu > Add to Home screen). After that it works with
no signal.

## How it's built

- `app.js`, `app.css`: the shared engine (guided questions, diagnosis, calibration, job log).
- `crusher-kb.js`, `motor-kb.js`: the knowledge for each tool. Add causes, symptoms and
  checks here; nothing else needs to change.
- `sw.js`: offline cache. Bump `VERSION` whenever any file changes so phones update.
