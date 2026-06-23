from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import ForecastResult, WeatherQuery
from app.schemas import ForecastResultRead, ForecastRunResponse
from app.services.openweather_service import OpenWeatherService
from app.utils.error_handlers import NotFoundError


class ForecastService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.openweather_service = OpenWeatherService()

    async def run_forecast(self, query_id: int) -> ForecastRunResponse:
        query = await self._get_query(query_id)

        if query.city:
            payload = await self.openweather_service.get_five_day_forecast_by_city(query.city)
        elif query.latitude is not None and query.longitude is not None:
            payload = await self.openweather_service.get_five_day_forecast_by_coordinates(
                query.latitude, query.longitude
            )
        else:
            raise NotFoundError("Forecast input data is incomplete for this query.")

        await self.db.execute(
            delete(ForecastResult).where(ForecastResult.query_id == query_id)
        )

        parsed = self.openweather_service.parse_forecast_results(payload)
        results = [ForecastResult(query_id=query_id, **item) for item in parsed]
        self.db.add_all(results)
        await self.db.commit()

        return await self.get_forecast(query_id)

    async def get_forecast(self, query_id: int) -> ForecastRunResponse:
        await self._get_query(query_id)
        stmt = (
            select(ForecastResult)
            .where(ForecastResult.query_id == query_id)
            .order_by(ForecastResult.forecast_time.asc())
        )
        result = await self.db.execute(stmt)
        rows = result.scalars().all()
        items = [ForecastResultRead.model_validate(row) for row in rows]
        return ForecastRunResponse(query_id=query_id, total_results=len(items), forecast_results=items)

    async def _get_query(self, query_id: int) -> WeatherQuery:
        stmt = select(WeatherQuery).where(WeatherQuery.id == query_id)
        result = await self.db.execute(stmt)
        query = result.scalar_one_or_none()
        if query is None:
            raise NotFoundError("Weather query not found.")
        return query
