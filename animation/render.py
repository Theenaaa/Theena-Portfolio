"""Render previews or a full 24 fps master for one of the three scenes."""

from pathlib import Path
from shoot import *

OUTPUT = Path(__file__).resolve().parent / "output"


def frame(shot, t):
    if shot == 0:
        walk(t)
        x = smooth(t / 4.5)
        z = 56.35 - 1.185 * t
        camera = v(
            -0.16 - 0.49 * x,
            0.99 + 0.29 * x + 0.014 * cos(t * 5.25),
            z + 3.08 + 0.85 * x,
        )
        target = v(-0.96 - 0.36 * x, 0.956, z)
        vf = 42 + 1 * x
        center = v(0, 0.6, z)
        scale = 6.4
    else:
        camera, target, vf, center, scale = play(shot, t)
    dyn = [add("d", l) for l in objects.items()]
    objects.clear()
    ctx.enable(gl.DEPTH_TEST)
    shadow = ortho(scale, scale, 100) @ look(center + sun * 32, center)
    vp = perspect(vf) @ look(camera, target)
    depth["vp"].write(shadow.T.copy())
    sbuf.use()
    sbuf.clear()
    for ins, vao, dp in dyn + static:
        dp.render(instances=ins.size // 64)
    multi.use()
    multi.clear(0.8, 0.85, 0.7)
    prog["eye"].value = tuple(camera)
    prog["vp"].write(vp.T.copy())
    prog["shadowVP"].write(shadow.T.copy())
    depthtex.use(0)
    noise.use(1)
    for ins, vao, dp in dyn + static:
        vao.render(instances=ins.size // 64)
    ctx.copy_framebuffer(buf, multi)
    for ins, vao, dp in dyn:
        vao.release()
        dp.release()
        ins.release()
    return buf.read(components=3)


if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] not in ("0", "1", "2", "peek", "time"):
        sys.exit(
            "Usage: python render.py 0|1|2  or  python render.py peek 0:2 1:3.43 2:3.43"
        )
    OUTPUT.mkdir(exist_ok=True)
    t0 = time.time()
    if sys.argv[1] == "peek":
        for f in sys.argv[2:]:
            shot, t = f.split(":")
            data = frame(int(shot), float(t))
            sp.run(
                [
                    "ffmpeg",
                    "-loglevel",
                    "error",
                    "-f",
                    "rawvideo",
                    "-pixel_format",
                    "rgb24",
                    "-s",
                    f"{W}x{H}",
                    "-i",
                    "-",
                    "-vf",
                    "vflip",
                    "-y",
                    str(OUTPUT / f"f{shot}-{t}.png"),
                ],
                input=data,
                check=True,
            )
            print(f, time.time() - t0, flush=True)
    elif sys.argv[1] == "time":
        for i in range(30):
            frame(0, i / 12)
        print("per frame", (time.time() - t0) / 30)
    else:
        shot = int(sys.argv[1])
        fps = 24
        path = str(OUTPUT / ["walk", "drive", "pull"][shot])
        p = sp.Popen(
            [
                "ffmpeg",
                "-loglevel",
                "error",
                "-f",
                "rawvideo",
                "-pixel_format",
                "rgb24",
                "-s",
                f"{W}x{H}",
                "-r",
                str(fps),
                "-i",
                "-",
                "-vf",
                "vflip,eq=contrast=1.09:saturation=1.04:gamma=0.96",
                "-pix_fmt",
                "yuv420p",
                "-c:v",
                "libx264",
                "-threads",
                "3",
                "-preset",
                "fast",
                "-crf",
                "17",
                "-movflags",
                "+faststart",
                "-y",
                path + ".mp4",
            ],
            stdin=sp.PIPE,
        )
        for i in range([108, 156, 156][shot]):
            p.stdin.write(frame(shot, i / fps))
            if i % 24 == 0:
                print(i, time.time() - t0, flush=True)
        p.stdin.close()
        assert p.wait() == 0
