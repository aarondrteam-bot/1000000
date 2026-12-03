"""Localiza ffmpeg: variable FFMPEG, el del sistema o el portátil de imageio-ffmpeg."""
import os
import shutil
import subprocess


def _find() -> str:
    if os.environ.get("FFMPEG"):
        return os.environ["FFMPEG"]
    sys_ff = shutil.which("ffmpeg")
    if sys_ff:
        return sys_ff
    import imageio_ffmpeg

    return imageio_ffmpeg.get_ffmpeg_exe()


FFMPEG = _find()


def run(args: list[str], cwd=None) -> None:
    cmd = [FFMPEG, "-y", "-hide_banner", "-loglevel", "error", *args]
    res = subprocess.run(cmd, capture_output=True, text=True, cwd=cwd)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg falló:\n{' '.join(cmd)}\n{res.stderr[-2000:]}")
