"""Serve the built demo and API on one loopback port for presentations."""
from pathlib import Path

import uvicorn
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .backend.main import app


def main():
    dist = Path(__file__).resolve().parent / "frontend" / "dist"
    index = dist / "index.html"
    if not index.is_file() or not (dist / "assets").is_dir():
        raise SystemExit("Chạy npm.cmd --prefix demo/frontend run build trước khi mở demo.")

    @app.get("/", include_in_schema=False)
    def homepage():
        return FileResponse(index, headers={"Cache-Control": "no-cache"})

    app.mount("/assets", StaticFiles(directory=dist / "assets"), name="assets")
    uvicorn.run(app, host="127.0.0.1", port=8080)


if __name__ == "__main__":
    main()
