
import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    Boolean, DateTime, ForeignKey,
    Numeric, Integer, String, CheckConstraint, func
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Reservation(Base):
    __tablename__ = "reservations"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    journey_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("journeys.id"),
        nullable=False
    )

    passenger_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False
    )

    front_seat: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    seats_requested: Mapped[int] = mapped_column(
        Integer,
        default=1,
        nullable=False
    )

    total_price: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(20),
        default="pending",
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
    journey: Mapped["Journey"] = relationship(
        back_populates="reservations"
    )

    passenger: Mapped["User"] = relationship(
        back_populates="reservations"
    )

    __table_args__ = (
        CheckConstraint(
            "seats_requested > 0",
            name="check_seats_requested"
        ),
        CheckConstraint(
            "total_price >= 0",
            name="check_reservation_price"
        ),
    )
