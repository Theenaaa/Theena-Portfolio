# Optional 3D animation source

The finished website already includes all six video files and both thumbnails. Use these tools only to change the 3D scenes. Text, sample data and website controls live in the separate site folder.

## Requirements

- Python 3.12 with the two packages in `requirements.txt`
- An OpenGL 3.3 context with multisample support. The renderer uses EGL on Linux and requests the default ModernGL backend on other platforms. The tested setup is Linux with Mesa and EGL.
- FFmpeg on your PATH with libx264 and libvpx-vp9 support for the two video formats

Open a terminal in this folder. Use a virtual environment if desired. On Windows, `py` can be used in place of `python`.

```sh
python -m pip install -r requirements.txt
python render.py peek 0:2 1:3.43 2:3.43
```

The preview command writes three still frames to `output/`. Each argument pairs the scene number with a time in seconds.

## Modify the scene

- `shoot.py` defines the ground, pavilion, players, equipment, lighting and movements. Look for `stadium`, `walk`, `bowler`, `striker` and `play`. The variable `W` selects the render width. Use a multiple of 32 such as 1280 or 1536 for even frame dimensions. `SS` selects multisampling.
- `render.py` controls the walkout camera and exports 24 fps master videos. The batting cameras are in `play` in `shoot.py`.
- `export_clips.py` converts one master to MP4 and WebM and captures a thumbnail for each batting scene.

For example, to rebuild the first six, run both commands below.

```sh
python render.py 1
python export_clips.py 1
```

Use 0 for the walkout, 1 for the lofted drive or 2 for the pull shot. The default output width is 1280. The original website used 1536-wide masters downscaled to 1280 for MP4 and 960 for WebM.

Review the new files in `output/site/`, then copy only the chosen clips and thumbnails to the portfolio’s `site/` folder. Rerunning a render replaces the matching generated file inside `output/`. The bundled website is kept separate.

If you change the timing of a strike, update the sound cue times in `site/match.js` and the thumbnail time in `export_clips.py`. The current bat contact is around 3.43 seconds. Sound is synthesized by the browser during playback.
