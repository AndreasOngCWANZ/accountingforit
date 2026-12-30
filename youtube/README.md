# YouTube packaging (every episode)

One markdown file per episode (title options, description, tags, chapters, settings) and one cover.
Delivered to `/mnt/project-files/youtube/`; copies of the text and covers live here. Nothing is uploaded from here.

## Steps for a new monthly episode

1. **Facts:** the episode's `SCRIPT.md`, `NUMBERS.md` and narration (`tools/spec.py`). Use only figures that are on screen.
2. **Title and cover text** (`yt-package` skill, `title.py`): write ten titles, lint them, keep one. Lead with the search phrase or the episode's own question plus a number. Cover text is at most three words and never repeats the title. Never promise an answer the film leaves for a later month.
3. **Chapters:** the final cut starts with the 17 s channel opening. Bare-episode SRT: add 17 s to each cue (26.5 s for Episodes 0 to 5, which also have a 9.5 s neon credit) (`yt-chapters` finds the breaks). Monthly scene cuts: add the clip frame counts in assembly order (scene clip, then its 7 s zoom-out), and round each scene start up 1 s. Check: first chapter 0:00, at least 3, each at least 10 s; the sum equals the final file's length; stills at a few chapter times show the right title cards.
4. **Description** (`yt-seo`, polished with the story-craft-studio skill): open with the question and the search words (shown above "...more"), then one short scene of the story, a list of what the viewer sees, chapters, series links, the fictional/not-advice line and credits. 15 tags at most; three hashtags.
5. **Cover:** grab a story frame from the final cut without a caption, write a config like `covers/ep2.json`, then
   `python3 youtube/make_cover.py covers/epN.json covers/epN.jpg`. Look at it at 640 px and at 320 px; move `box` until the plate covers no face or key prop and stays inside the frame.
   Frame grab: `ffmpeg -ss <seconds> -i <episode>.mp4 -frames:v 1 hN.png` (the configs name the frame file; frames are not committed).

## Series look

Scene fills the frame; words on the red title-card plate (cream rim, ink outline) from the film's title cards; yellow starburst with the episode number (top left, or top right where the sign sits); dark tag "AMAZING STOOLS · ACCOUNTING FOR ENGINEERS" bottom left. Alfa Slab One and Jost (SIL OFL).
