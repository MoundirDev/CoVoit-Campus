from fastapi import FastAPI

from app.routes.auth import router as auth_router
from app.routes.journey import router as journey_router
from app.routes.reservation import router as reservation_router

app = FastAPI(
    title="CoVoitCampus API",
    version="1.0.0"
)

app.include_router(auth_router)
app.include_router(journey_router)
app.include_router(reservation_router)


@app.get("/")
def home():
    return {"message": "CoVoitCampus API is running"}