"""Session-scoped access to explicitly selected Markdown directories."""
import hashlib
import os
from pathlib import Path
import secrets
import stat
import subprocess
import sys
import tempfile
import threading

from .service_errors import Conflict


def pick_directory():
    if sys.platform == "darwin":
        result = subprocess.run(
            ["/usr/bin/osascript", "-e",
             'POSIX path of (choose folder with prompt "Markdown 笔记")'],
            capture_output=True, text=True, timeout=300, env={"PATH": "/usr/bin:/bin"})
        if result.returncode and "-128" not in result.stderr:
            raise ValueError("无法打开 macOS 文件夹选择器")
        return result.stdout.rstrip("\n")
    # Run the native dialog on the main thread of its own process.
    result = subprocess.run([sys.executable, "-I", "-c",
                             "from tkinter.filedialog import askdirectory; print(askdirectory())"],
                            capture_output=True, text=True, timeout=300)
    if result.returncode:
        raise ValueError("本机文件夹选择器不可用")
    return result.stdout.rstrip("\n")


class Notes:
    def __init__(self, project=None):
        self.project = project
        self.folders = {}
        self.lock = threading.Lock()

    def run(self, action, data):
        if action == "choose":
            selected = pick_directory()
            if not selected:
                return None
            folder = Path(selected).resolve(strict=True)
            files = sorted(p.name for p in folder.iterdir()
                           if p.suffix.lower() == ".md" and not p.name.startswith(".")
                           and not p.is_symlink() and p.is_file())
            token = secrets.token_urlsafe()
            self.folders[token] = (folder, folder.stat())
            return dict(token=token, folder=folder.name, files=files)
        with self.lock:
            root, initial = self.folders[data["token"]]
            if not os.path.samestat(root.stat(), initial):
                raise ValueError("请重新选择文件夹")
            name = data["name"]
            if (not isinstance(name, str) or not name.strip() or name.startswith(".")
                    or Path(name).name != name or Path(name).suffix.lower() != ".md"
                    or any(c in name for c in '\\\r\n\0')):
                raise ValueError("无效的 Markdown 文件名")
            path = root / name
            if self.project and (path == self.project / "notebook.md"
                                 or self.project / ".mathnb" in path.parents):
                raise ValueError("项目文件请在原编辑器中打开")
            if path.is_symlink():
                raise ValueError("不支持符号链接")
            previous = None
            if path.exists():
                info = path.stat()
                if not stat.S_ISREG(info.st_mode) or info.st_size > 8_000_000:
                    raise ValueError("仅支持 8 MB 以内的 Markdown 文件")
                with os.fdopen(os.open(path, os.O_RDONLY | os.O_NOFOLLOW), "rb") as f:
                    raw = f.read()
                previous = hashlib.sha256(raw).hexdigest()
            if action == "open":
                if previous is None:
                    raise ValueError("文件已移动")
                return dict(body=raw.decode("utf-8"), digest=previous)
            if action != "save" or not isinstance(data.get("body"), str):
                raise ValueError("无效的笔记操作")
            if previous != data["digest"]:
                raise Conflict("文件已存在或已在外部更改，请另存为新文件")
            raw = data["body"].encode("utf-8")
            if len(raw) > 8_000_000:
                raise ValueError("文件超过 8 MB")
            with tempfile.NamedTemporaryFile(dir=root, delete=False) as f:
                temp = Path(f.name)
                try:
                    f.write(raw)
                    f.flush()
                    os.fsync(f.fileno())
                    if previous is None:
                        os.link(temp, path)
                    else:
                        os.chmod(temp, stat.S_IMODE(info.st_mode) & 0o777)
                        os.replace(temp, path)
                finally:
                    temp.unlink(missing_ok=True)
            return dict(digest=hashlib.sha256(raw).hexdigest())
