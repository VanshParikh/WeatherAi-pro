from datetime import datetime

from sqlalchemy import JSON, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )


class WeatherQuery(TimestampMixin, Base):
    __tablename__ = "weather_queries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    query_type: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    city: Mapped[str | None] = mapped_column(String(120), nullable=True, index=True)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    label: Mapped[str | None] = mapped_column(String(150), nullable=True)
    queried_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False, index=True
    )

    weather_records: Mapped[list["WeatherRecord"]] = relationship(
        back_populates="query", cascade="all, delete-orphan"
    )
    forecast_results: Mapped[list["ForecastResult"]] = relationship(
        back_populates="query", cascade="all, delete-orphan"
    )
    exports: Mapped[list["Export"]] = relationship(
        back_populates="query", cascade="all, delete-orphan"
    )


class WeatherRecord(Base):
    __tablename__ = "weather_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    query_id: Mapped[int] = mapped_column(
        ForeignKey("weather_queries.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    record_time: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)
    data_type: Mapped[str] = mapped_column(String(30), nullable=False, default="current")
    temperature: Mapped[float | None] = mapped_column(Float, nullable=True)
    feels_like: Mapped[float | None] = mapped_column(Float, nullable=True)
    humidity: Mapped[float | None] = mapped_column(Float, nullable=True)
    pressure: Mapped[float | None] = mapped_column(Float, nullable=True)
    wind_speed: Mapped[float | None] = mapped_column(Float, nullable=True)
    rainfall: Mapped[float | None] = mapped_column(Float, nullable=True)
    weather_main: Mapped[str | None] = mapped_column(String(80), nullable=True)
    weather_description: Mapped[str | None] = mapped_column(String(255), nullable=True)
    air_quality_index: Mapped[float | None] = mapped_column(Float, nullable=True)
    raw_api_response: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    query: Mapped["WeatherQuery"] = relationship(back_populates="weather_records")


class ForecastResult(TimestampMixin, Base):
    __tablename__ = "forecast_results"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    query_id: Mapped[int] = mapped_column(
        ForeignKey("weather_queries.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    model_type: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    forecast_time: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)
    predicted_temperature: Mapped[float | None] = mapped_column(Float, nullable=True)
    predicted_rainfall: Mapped[float | None] = mapped_column(Float, nullable=True)
    predicted_humidity: Mapped[float | None] = mapped_column(Float, nullable=True)
    lower_bound: Mapped[float | None] = mapped_column(Float, nullable=True)
    upper_bound: Mapped[float | None] = mapped_column(Float, nullable=True)
    anomaly_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    feature_importance: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    source: Mapped[str | None] = mapped_column(String(50), nullable=True)

    query: Mapped["WeatherQuery"] = relationship(back_populates="forecast_results")


class Export(TimestampMixin, Base):
    __tablename__ = "exports"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    query_id: Mapped[int] = mapped_column(
        ForeignKey("weather_queries.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    export_type: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    file_path: Mapped[str] = mapped_column(Text, nullable=False)

    query: Mapped["WeatherQuery"] = relationship(back_populates="exports")
