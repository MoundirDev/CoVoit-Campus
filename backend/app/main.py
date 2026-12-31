from fastapi import FastAPI

app = FastAPI(
    title="CoVoitCampus API",
    description="University carpooling platform",
    version="1.0.0"
)


@app.get("/")
def home():
    return {"message": "CoVoitCampus API is running"}