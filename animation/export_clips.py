"""Encode new MP4, WebM and stills into output/site without changing the portfolio."""

import argparse
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent
NAMES = ["walk", "drive", "pull"]
STILLS = {"drive": "3.83", "pull": "3.55"}


def encode(chapter):
    name = NAMES[chapter]
    master = HERE / "output" / (name + ".mp4")
    if not master.is_file():
        raise SystemExit(f"Render {name} first using python render.py {chapter}")
    dest = HERE / "output" / "site"
    dest.mkdir(exist_ok=True)
    base = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(master)]
    mp4 = dest / (name + ".mp4")
    subprocess.run(
        [
            *base,
            "-vf",
            "scale=1280:-2:flags=lanczos",
            "-c:v",
            "libx264",
            "-crf",
            "21",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            str(mp4),
        ],
        check=True,
    )
    subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-i",
            str(mp4),
            "-vf",
            "scale=960:-2",
            "-threads",
            "6",
            "-row-mt",
            "1",
            "-tile-columns",
            "2",
            "-cpu-used",
            "5",
            "-b:v",
            "0",
            "-crf",
            "31",
            "-c:v",
            "libvpx-vp9",
            str(dest / (name + ".webm")),
        ],
        check=True,
    )
    if name in STILLS:
        subprocess.run(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-y",
                "-ss",
                STILLS[name],
                "-i",
                str(mp4),
                "-frames:v",
                "1",
                "-q:v",
                "2",
                "-pix_fmt",
                "yuvj420p",
                str(dest / (name + ".jpg")),
            ],
            check=True,
        )
    print(f"{name} ready to review in {dest}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("chapter", type=int, choices=[0, 1, 2])
    encode(parser.parse_args().chapter)
