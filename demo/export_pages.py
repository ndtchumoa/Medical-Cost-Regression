"""Export the read-only overview for the Pages build, using the FastAPI handler."""
from pathlib import Path

from .backend.routers.overview import overview


def main():
    output = Path(__file__).parent / "frontend" / "pages-dist"
    if not (output / "index.html").is_file():
        raise SystemExit("Run npm --prefix demo/frontend run build:pages first.")
    data = overview()
    if len(data.observations) != data.total or data.main.n != data.total:
        raise ValueError("Inconsistent sample sizes")
    (output / "overview.json").write_text(data.model_dump_json(), encoding="utf-8")
    print(f"Exported {data.total} observations for GitHub Pages.")


if __name__ == "__main__":
    main()
