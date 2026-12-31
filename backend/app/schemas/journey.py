
from pydantic import BaseModel, Field
from uuid import UUID
from datetime import datetime
from decimal import Decimal


class JourneyCreate(BaseModel):
    departure_location: str
    departure_lat: float = Field(ge=-90, le=90)
    departure_lng: float = Field(ge=-180, le=180)

    destination_location: str
    destination_lat: float = Field(ge=-90, le=90)
    destination_lng: float = Field(ge=-180, le=180)

    departure_time: datetime

    total_seats: int = Field(ge=1, le=8)

    price_per_seat: Decimal = Field(ge=0)

    car_matricule: str


class JourneyUpdate(BaseModel):
    departure_location: str | None = None
    departure_lat: float | None = Field(default=None, ge=-90, le=90)
    departure_lng: float | None = Field(default=None, ge=-180, le=180)

    destination_location: str | None = None
    destination_lat: float | None = Field(default=None, ge=-90, le=90)
    destination_lng: float | None = Field(default=None, ge=-180, le=180)

    departure_time: datetime | None = None
    total_seats: int | None = Field(default=None, ge=1, le=8)
    price_per_seat: Decimal | None = Field(default=None, ge=0)
    car_matricule: str | None = None


class JourneyResponse(BaseModel):
    id: UUID
    driver_id: UUID

    departure_location: str
    departure_lat: float
    departure_lng: float

    destination_location: str
    destination_lat: float
    destination_lng: float

    departure_time: datetime
    total_seats: int
    available_seats: int

    price_per_seat: Decimal
    distance: Decimal | None
    status: str
    car_matricule: str

    created_at: datetime

    model_config = {"from_attributes": True}


class JourneySearch(BaseModel):
    departure_location: str
    destination_location: str
    departure_time: datetime | None = None
