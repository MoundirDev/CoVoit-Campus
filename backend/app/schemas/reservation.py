
from pydantic import BaseModel, Field
from uuid import UUID
from datetime import datetime
from decimal import Decimal


class ReservationCreate(BaseModel):
    journey_id: UUID
    front_seat: bool = False
    seats_requested: int = Field(default=1, ge=1, le=8)


class ReservationUpdate(BaseModel):
    status: str


class ReservationResponse(BaseModel):
    id: UUID
    journey_id: UUID
    passenger_id: UUID

    front_seat: bool
    seats_requested: int
    total_price: Decimal

    status: str

    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
