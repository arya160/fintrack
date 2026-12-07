import logging

from fastapi import FastAPI, HTTPException
from prometheus_fastapi_instrumentator import Instrumentator
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from app.api.routes.auth import router as auth_router
from app.api.routes.categories import router as categories_router
from app.api.routes.transactions import router as transactions_router
from app.api.routes.budgets import router as budgets_router
from app.api.routes.analytics import router as analytics_router

from app.db.session import engine


logger = logging.getLogger(__name__)

app = FastAPI(
    title="FinTrack API",
    description="Personal Finance Management System",
    version="0.1.0",
)

Instrumentator().instrument(app).expose(app)

app.include_router(auth_router)
app.include_router(categories_router)
app.include_router(transactions_router)
app.include_router(budgets_router)
app.include_router(analytics_router)

@app.get("/", tags=["General"])
def root():
    return {
        "application": "FinTrack",
        "version": "0.1.0",
        "status": "running",
    }


@app.get("/health/live", tags=["Health"])
def liveness():
    return {"status": "alive"}


@app.get("/health/ready", tags=["Health"])
def readiness():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "ready",
            "database": "connected",
        }

    except SQLAlchemyError:
        logger.warning("Database readiness check failed")

        raise HTTPException(
            status_code=503,
            detail="Database unavailable",
        )
