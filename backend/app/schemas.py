from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator


class WeatherSearchCityRequest(BaseModel):
    city: str = Field(..., min_length=1, max_length=120)
    label: str | None = Field(default=None, max_length=150)

    @field_validator("city")
    @classmethod
    def strip_city(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("City must not be empty.")
        return value


class WeatherSearchCoordinatesRequest(BaseModel):
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    label: str | None = Field(default=None, max_length=150)


class WeatherQueryUpdateRequest(BaseModel):
    label: str = Field(..., min_length=1, max_length=150)


class WeatherQueryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    query_type: str
    city: str | None
    latitude: float | None
    longitude: float | None
    label: str | None
    queried_at: datetime
    created_at: datetime


class WeatherRecordRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    query_id: int
    record_time: datetime
    data_type: str
    temperature: float | None
    feels_like: float | None
    humidity: float | None
    pressure: float | None
    wind_speed: float | None
    rainfall: float | None
    weather_main: str | None
    weather_description: str | None
    air_quality_index: float | None
    raw_api_response: dict[str, Any] | None


class ForecastResultRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    query_id: int
    model_type: str
    forecast_time: datetime
    predicted_temperature: float | None
    predicted_rainfall: float | None
    predicted_humidity: float | None
    lower_bound: float | None
    upper_bound: float | None
    anomaly_score: float | None
    feature_importance: dict[str, Any] | None
    source: str | None
    created_at: datetime


class ExportRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    query_id: int
    export_type: str
    file_name: str
    file_path: str
    created_at: datetime


class WeatherQueryDetail(BaseModel):
    query: WeatherQueryRead
    weather_records: list[WeatherRecordRead]
    forecast_results: list[ForecastResultRead] = Field(default_factory=list)
    exports: list[ExportRead] = Field(default_factory=list)


class ForecastRunResponse(BaseModel):
    query_id: int
    total_results: int
    forecast_results: list[ForecastResultRead]


class ExportResponse(BaseModel):
    export: ExportRead
    download_path: str


class MessageResponse(BaseModel):
    message: str


class ErrorResponse(BaseModel):
    detail: str
