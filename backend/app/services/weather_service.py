from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models import WeatherQuery, WeatherRecord
from app.schemas import (
    ExportRead,
    ForecastResultRead,
    WeatherQueryDetail,
    WeatherQueryRead,
    WeatherQueryUpdateRequest,
    WeatherRecordRead,
)
from app.services.openweather_service import OpenWeatherService
from app.utils.error_handlers import NotFoundError


class WeatherService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.openweather_service = OpenWeatherService()

    async def search_by_city(self, city: str, label: str | None = None) -> WeatherQueryDetail:
        current_weather = await self.openweather_service.get_current_weather_by_city(city)
        forecast_weather = await self.openweather_service.get_five_day_forecast_by_city(city)
        return await self._persist_weather_query(
            query_type="city",
            city=current_weather.get("name", city),
            latitude=current_weather.get("coord", {}).get("lat"),
            longitude=current_weather.get("coord", {}).get("lon"),
            label=label,
            current_payload=current_weather,
            forecast_payload=forecast_weather,
        )

    async def search_by_coordinates(
        self,
        latitude: float,
        longitude: float,
        label: str | None = None,
        query_type: str = "coordinates",
    ) -> WeatherQueryDetail:
        current_weather = await self.openweather_service.get_current_weather_by_coordinates(
            latitude, longitude
        )
        forecast_weather = (
            await self.openweather_service.get_five_day_forecast_by_coordinates(
                latitude, longitude
            )
        )
        return await self._persist_weather_query(
            query_type=query_type,
            city=current_weather.get("name"),
            latitude=latitude,
            longitude=longitude,
            label=label,
            current_payload=current_weather,
            forecast_payload=forecast_weather,
        )

    async def _persist_weather_query(
        self,
        *,
        query_type: str,
        city: str | None,
        latitude: float | None,
        longitude: float | None,
        label: str | None,
        current_payload: dict,
        forecast_payload: dict,
    ) -> WeatherQueryDetail:
        weather_query = WeatherQuery(
            query_type=query_type,
            city=city,
            latitude=latitude,
            longitude=longitude,
            label=label or city or f"{latitude},{longitude}",
            queried_at=datetime.utcnow(),
        )
        self.db.add(weather_query)
        await self.db.flush()

        current_record = WeatherRecord(
            query_id=weather_query.id,
            **self.openweather_service.parse_weather_record(current_payload, "current"),
        )
        self.db.add(current_record)

        forecast_records = [
            WeatherRecord(
                query_id=weather_query.id,
                record_time=item["forecast_time"],
                data_type="forecast",
                temperature=item["predicted_temperature"],
                feels_like=None,
                humidity=item["predicted_humidity"],
                pressure=None,
                wind_speed=None,
                rainfall=item["predicted_rainfall"],
                weather_main=None,
                weather_description=None,
                air_quality_index=None,
                raw_api_response=None,
            )
            for item in self.openweather_service.parse_forecast_results(forecast_payload)
        ]
        self.db.add_all(forecast_records)

        await self.db.commit()
        return await self.get_query_detail(weather_query.id)

    async def list_queries(self) -> list[WeatherQueryRead]:
        stmt = select(WeatherQuery).order_by(WeatherQuery.queried_at.desc())
        result = await self.db.execute(stmt)
        queries = result.scalars().all()
        return [WeatherQueryRead.model_validate(query) for query in queries]

    async def get_query_detail(self, query_id: int) -> WeatherQueryDetail:
        stmt = (
            select(WeatherQuery)
            .where(WeatherQuery.id == query_id)
            .options(
                selectinload(WeatherQuery.weather_records),
                selectinload(WeatherQuery.forecast_results),
                selectinload(WeatherQuery.exports),
            )
        )
        result = await self.db.execute(stmt)
        query = result.scalar_one_or_none()
        if query is None:
            raise NotFoundError("Weather query not found.")

        return WeatherQueryDetail(
            query=WeatherQueryRead.model_validate(query),
            weather_records=[
                WeatherRecordRead.model_validate(record)
                for record in sorted(query.weather_records, key=lambda item: item.record_time)
            ],
            forecast_results=[
                ForecastResultRead.model_validate(item)
                for item in sorted(query.forecast_results, key=lambda entry: entry.forecast_time)
            ],
            exports=[
                ExportRead.model_validate(item)
                for item in sorted(query.exports, key=lambda entry: entry.created_at)
            ],
        )

    async def update_query(
        self, query_id: int, payload: WeatherQueryUpdateRequest
    ) -> WeatherQueryRead:
        query = await self._get_query(query_id)
        query.label = payload.label
        await self.db.commit()
        await self.db.refresh(query)
        return WeatherQueryRead.model_validate(query)

    async def delete_query(self, query_id: int) -> None:
        query = await self._get_query(query_id)
        await self.db.delete(query)
        await self.db.commit()

    async def _get_query(self, query_id: int) -> WeatherQuery:
        stmt = select(WeatherQuery).where(WeatherQuery.id == query_id)
        result = await self.db.execute(stmt)
        query = result.scalar_one_or_none()
        if query is None:
            raise NotFoundError("Weather query not found.")
        return query
