# Setup: Amazing Stools video tools on a new account or machine

This gets the whole video pipeline running somewhere new: the Lemo-Opuscar film library, the episode build tools in this repo, the Kokoro narrator voice, ffmpeg, the series music, and the two Claude skills. It contains no secrets and needs no API keys.

Rules that never change: **never commit `.mp4` files** (public repo), deliver clips through the project files folder, and keep the `story-craft-studio` skill out of git. `CLAUDE.md` is the working guide; if this file and `CLAUDE.md` disagree, `CLAUDE.md` wins.

## 1. What you are setting up

| Piece | Where it comes from |
|---|---|
| This repo (episode sources, scripts, numbers, YouTube packages) | `github.com/AndreasOngCWANZ/accountingforit` |
| Lemo-Opuscar film library (render, TTS, sfx and mux tools, styles) | `github.com/lemomo-ai/lemo-opuscar`, cloned by the `lemo-opuscar` skill to `~/lemo-opuscar` (this is `$LIB`) |
| `lemo-opuscar` skill | In the repo: `.claude/skills/lemo-opuscar/` (nothing to install) |
| `story-craft-studio` skill | **Not in git.** Andreas keeps the `.skill` package; install it by hand (step 6) |
| Narrator voice | Kokoro `af_heart`, installed by `setup.sh deps voice` |
| Series music | `tools/score.py` (synthesised; needs numpy, scipy, soundfile) |
| Episode build scripts | `day-two/tools`, `day-two/assembly` (July); the August copies are on an unmerged branch (see step 9) |

## 2. Choose where it runs

**A. Claude Code in the cloud (what we have used).** The repo is cloned fresh into an ephemeral container for each session. Add the repo to the new account's project, grant GitHub access (https://claude.ai/connect-github), and make sure the environment's network policy allows `github.com`, `raw.githubusercontent.com`, `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org` and `huggingface.co` or wherever the voice model is fetched from (see step 5). Nothing persists between sessions except what you commit or put in the project files folder, so every new session repeats steps 3 to 5 (a few minutes).

**B. A PC or Mac with Claude Code.** Install once, keep the library and clone. On Windows, use Git Bash and note the gotchas in step 10.

## 3. Prerequisites

| Tool | Version | Check |
|---|---|---|
| git | any recent | `git --version` |
| Node.js | 20 or later (22 works) | `node -v` |
| Python | 3.11 or later, below 3.14 for the voice tier | `python3 --version` |
| ffmpeg and ffprobe | **7 or later** for `mux.sh` | `ffmpeg -version` |
| Python packages for assembly and music | numpy, scipy, soundfile, Pillow | `pip install numpy scipy soundfile pillow` |

The library's setup script reports missing Node, ffmpeg or Python but does not install them. If your system ffmpeg is older than 7 (the cloud image has 6.1, which only warns for stills and video but is not enough for `mux.sh`), put a newer one first on `PATH`:

```sh
pip install imageio-ffmpeg
FF=$(python3 -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
mkdir -p ~/bin && ln -sf "$FF" ~/bin/ffmpeg && export PATH=$HOME/bin:$PATH
ffmpeg -version | head -1   # must say 7 or later
```

Repeat the `export PATH` in every new shell. `ffprobe` from the system is fine for durations.

## 4. Get the repo and the film library

```sh
git clone https://github.com/AndreasOngCWANZ/accountingforit.git
cd accountingforit

# Clone/update the library to ~/lemo-opuscar and print LIB=<path> on the last line
sh .claude/skills/lemo-opuscar/scripts/setup.sh
export LIB=$HOME/lemo-opuscar

# Core tools: Node packages, headless Chromium for the renderer, Python venv at $LIB/.venv
sh .claude/skills/lemo-opuscar/scripts/setup.sh deps
```

In Claude Code you can instead just ask for the `lemo-opuscar` skill; it runs the same scripts. Read `$LIB/AGENTS.md` and `$LIB/DIRECTOR.md` (section 11 lists the deliverables) before building. In the cloud, Chromium and Playwright are preinstalled; do not run `playwright install` yourself.

## 5. Voice (Kokoro af_heart)

```sh
sh .claude/skills/lemo-opuscar/scripts/setup.sh deps voice
```

This installs the voice tier into `$LIB/.venv` and downloads the Kokoro model files (`core/tts/kokoro-v1.0.onnx`, `voices-v1.0.bin`) via `$LIB/tools/fetch.sh voice`. If the download host is blocked by the network policy, allow it and rerun.

The narrator is **`af_heart`, American English `en-us`, speed 0.88**, for every episode. Do not switch voices. ElevenLabs and `bm_george` were tried and dropped; no account or key is needed.

Always run Python with the library's venv: `$LIB/.venv/bin/python` (on Windows `$LIB/.venv/Scripts/python.exe`). Word timings in the timelines are estimates because speech-to-text is not available, so ask Andreas for a listening check.

## 6. The story-craft-studio skill (kept out of git)

It holds licensed Pip Decks text for personal use and the repo is public, so `.claude/skills/story-craft-studio/` is in `.gitignore`.

1. Get the `.skill` package from Andreas. In this project it was uploaded to `/mnt/project-files/uploads/hearth/` (the zip named `51c25a3a-...`); the account that owns the licence has the original.
2. Unzip it into `.claude/skills/story-craft-studio/` of every clone (a `.skill` file is a zip).
3. Check `git status` shows nothing for that folder. Never commit it and never quote deck text in commits, PRs or YouTube text.

Use it whenever writing or revising a script, a scene's story, narration or YouTube text. The four hook rules in `CLAUDE.md` are the pass/fail test; the skill is the toolbox.

## 7. Build a scene (July tools; August is the same shape)

```sh
export LIB=$HOME/lemo-opuscar PATH=$HOME/bin:$PATH
cd accountingforit
sh day-two/tools/scene_any.sh s01 s02a s02b     # voice -> timeline -> picture -> mux, writes day-two/out/<scene>.mp4
```

What it does per scene: `build_scene.py <scene> 0.88` voices the lines in `tools/spec.py` (`voice/<scene>.wav`, `toon/timeline.json`), `video.mjs` renders the picture (toon story clip for `a` scenes, Sketchnote page for `b` scenes) at 24 fps, and `mux.sh` mixes to about -14 LUFS. Notes:

- `spec.py` holds the lines, the 2 s end gap and the sound effects. Scene ids are `s01`, `s02a`, `s02b`.
- Page scenes (`b`) are slow (up to 15 to 20 minutes). Run them in the background.
- Stills and contact sheets: `cd $LIB && node core/render/still.mjs <project>/page --q "scene=s03b" ...`; look for overlapping or cut-off text, hands or stamps over numbers, headless characters.
- Re-run `build_scene.py` for the right scene before any page re-render: renders read the shared `timeline.json`, and building another scene overwrites it.
- Do not use the old `scene.sh` and `scene_page.sh` (hard-coded Windows paths).
- No music per scene. Music goes in at final assembly only.

## 8. Final assembly

Order: opening (17 s, `bright-rovers-opening-v2/audio-opening.mp4`) → neon card (9.5 s, `neon-opening/neon-opening-audio.mp4`) → the episode (1 s fades) → closing (`closing-toon/closing-audio.mp4`) → credits card (3 s). Those channel clips are the only `.mp4` files kept in git.

```sh
CLIPS=/mnt/project-files/day-two-july sh day-two/assembly/assemble.sh     # July
sh episode-1-assembly/assemble.sh                                          # Episode 1
```

`assemble.sh` runs `flow_shots.sh` (whole-flow zoom-outs, once), `mix_story.py` (joins clip audio and lays `tools/score.py` music: story about 15 dB and page about 31 dB under the narration), the credits card from `CREDITS.txt`, one `concat` join to 1920x1080, 24 fps, limited-range yuv420p, then two-pass `loudnorm` to -14 LUFS, true peak -1.5 dB. Copy the scripts into a new month's folder. Check stills at every join.

Delivery: write clips to `/mnt/project-files/<episode>/`. The folder takes about 500 MB per file, so deliver full-quality episodes as split parts under 500 MB (Andreas joins them) and do not re-encode the master small. For phone review cuts use the 720p review script (`august/assembly/review_cut.sh`).

## 9. August (Episode 3): current state of the code

The August folder (`august/`, with its own `tools/`, `toon/`, `page/` and `assembly/`) is **not on `main` yet**. It lives on branch `claude/project-thread-ezposv` and has the unmerged `NUMBERS.md`, `SCRIPT.md`, `aug_numbers.py` (checks the numbers), `build_scene.py`, `scene_any.sh`, `render.sh` (render without re-voicing), `contact.sh` (contact sheet) and `review_cut.sh`. To use it:

```sh
git fetch origin claude/project-thread-ezposv
git checkout -b my-august origin/claude/project-thread-ezposv   # or merge its PR to main first
sh august/tools/scene_any.sh a02a a02b
```

Finished August clips and the numbers/script copies are in the project files folder under `episode-3/`. Merge that branch's PR to `main` when Andreas agrees, so new threads start from current rules.

## 10. Known gotchas

- `film.js` must not redeclare names that `engine.js` already declares (`GLY`).
- Regex-patching `chars.js` once dropped `drawHead(...)` and left characters headless; look at stills after any patch.
- Long sign text overflows: set a font size and `maxW`. Pointing fingers and stamps cover numbers: check stills.
- Hold the poster and final title long enough that the end wipe does not cut them off.
- Scene clips are full-range video and zoom-outs limited-range: convert all to limited-range yuv420p before joining (the assemble scripts do).
- Library files in pages use absolute URLs (`/core/lib.js`); in scripts use `$LIB/...`, never `../..`.
- Every picture and sound keys off the timeline by word anchors (`wt(id, key, n)`, `ls(id)`); never hard-code seconds.
- Git tags cannot be pushed from the cloud.
- Windows: very long Bash commands are rejected (write a script file first), Python needs `C:/...` paths, and the old tools (`day-one/tools/render.sh`, `day-two/tools/scene.sh`, `scene_page.sh`) hard-code `C:/Users/andreas.ong/...` and `C:/Mono/anime`.
- `ffmpeg` older than 7 fails in `mux.sh`; check `ffmpeg -version` first.
- Never push `.mp4` files, and keep `story-craft-studio` out of git.

## 11. YouTube (optional, after the episode is final)

Packaging steps are in `youtube/README.md`; generic upload steps are in `/mnt/project-files/youtube/YOUTUBE.md`. Uploads go **private only**, through the Composio YouTube connection for the Bright Rovers channel (connect it in the new account). Nothing is made public without Andreas.

## 12. Quick check that it all works

```sh
node -v && python3 --version && ffmpeg -version | head -1
ls $LIB/core/tts/kokoro-v1.0.onnx $LIB/.venv/bin/python
sh day-two/tools/scene_any.sh s01 && ffprobe -v error -show_entries format=duration -of csv=p=0 day-two/out/s01.mp4
```

If `s01.mp4` appears with a duration of several seconds and has narration, the toolchain is ready. Tell Andreas the word timing is unverified and needs a listening check.
