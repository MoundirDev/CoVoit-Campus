
import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    String, DateTime, Integer, Numeric,
    ForeignKey, CheckConstraint, func
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Journey(Base):
    __tablename__ = "journeys"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    driver_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False
    )

    departure_location: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    departure_lat: Mapped[float] = mapped_column(nullable=False)
    departure_lng: Mapped[float] = mapped_column(nullable=False)

    destination_location: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    destination_lat: Mapped[float] = mapped_column(nullable=False)
    destination_lng: Mapped[float] = mapped_column(nullable=False)

    departure_time: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )

    total_seats: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    available_seats: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    price_per_seat: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    distance: Mapped[Decimal | None] = mapped_column(
        Numeric(8, 2),
        nullable=True
    )

    status: Mapped[str] = mapped_column(
        String(20),
        default="pending",
        nullable=False
    )

    car_matricule: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )

    # Relationships
    driver: Mapped["User"] = relationship(
        back_populates="journeys"
    )

    reservations: Mapped[list["Reservation"]] = relationship(
        back_populates="journey"
    )

    __table_args__ = (
        CheckConstraint(
            "available_seats >= 0 AND available_seats <= total_seats",
            name="check_available_seats"
        ),
        CheckConstraint(
            "total_seats > 0",
            name="check_total_seats"
        ),
        CheckConstraint(
            "price_per_seat >= 0",
            name="check_price"
        ),
        CheckConstraint(
            "departure_lat BETWEEN -90 AND 90",
            name="check_departure_lat"
        ),
        CheckConstraint(
            "departure_lng BETWEEN -180 AND 180",
            name="check_departure_lng"
        ),
        CheckConstraint(
            "destination_lat BETWEEN -90 AND 90",
            name="check_destination_lat"
        ),
        CheckConstraint(
            "destination_lng BETWEEN -180 AND 180",
            name="check_destination_lng"
        ),
    )
