# Listening to an episode with Whisper

`tools/listen.py` transcribes a clip on the CPU and compares it with the script in the scene's timeline. Nothing is uploaded; the model runs locally.

## Run it

```sh
sh .claude/skills/lemo-opuscar/scripts/setup.sh deps voice     # once per session; installs faster-whisper with the voice tools
~/lemo-opuscar/.venv/bin/python tools/listen.py <scene.mp4 or voice.wav> --timeline <month>/voice/timeline_p12b.json
```

- For a joined cut, add `--offset <seconds where the scene starts>`.
- Best moment: on `voice/<id>.wav`, straight after `build_scene.py` and before rendering.
- The model (`small.en`, int8, 240 MB) is saved in `/mnt/project-files/models/whisper-small.en-ct2-int8`, so cloud sessions download nothing. Elsewhere it falls back to `small.en`, which faster-whisper downloads by itself.
- In the cloud, that automatic download fails: Hugging Face serves the weights from another host that is not allowed. The saved copy was made from OpenAI's own file (`openaipublic.azureedge.net`), converted with `ctranslate2`.
- Speed on 4 CPU cores: about 6 times faster than real time.

## Reading the result

Each difference is played a second time on its own; only those that still differ are printed, with both hearings. Treat them as places to listen to, not as proven mistakes.

| It catches | It does not catch |
|---|---|
| Missing, extra and wrong words, wrong numbers | Tone, pace, odd stress, a robotic sound |
| Badly mispronounced words (if they turn into another word) | A slight mispronunciation, which Whisper corrects to the likely word |
| A muted line, a line more than 6 dB off the others, unplanned silence | "and", "dollars", "cents": ignored, so that $698.50 can match its spoken form |
| A word far from its cue (over about half a second) | Exact cue timing: Whisper is itself off by about 0.1 s, sometimes 0.5 s or more |
| Loudness and true peak | Whether the script or the numbers are right |

- Known false alarms: "A A S B", "an asset" heard as "and asset", 's before "was".
- Numbers are left out of the timing check, because Whisper times written numbers badly.
- Silences and line levels need narration without music; under music only the words are reliable.

## Why faster-whisper

| Tool | Verdict |
|---|---|
| faster-whisper | **Used.** Already part of the film library's voice tools; no PyTorch; fast on CPU |
| openai/whisper | The original. Same models, but needs PyTorch (about 6 GB installed here) and gains nothing |
| whisper.cpp | Also light and good on CPU, but one more tool to build for the same models |
| whisperX | Tighter word times through a second model and speaker labels. Heavy (101 packages). Worth another look only if the pictures must hit words more exactly |
