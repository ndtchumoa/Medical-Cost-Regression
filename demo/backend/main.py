from fastapi import FastAPI

from .routers import overview

app = FastAPI(title="Medical Cost Regression", version="0.1.0")
app.include_router(overview.router, prefix="/api")


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
