from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas import (
    MessageResponse,
    WeatherQueryDetail,
    WeatherQueryRead,
    WeatherQueryUpdateRequest,
    WeatherSearchCityRequest,
    WeatherSearchCoordinatesRequest,
)
from app.services.weather_service import WeatherService


router = APIRouter(prefix="/weather", tags=["weather"])


@router.post("/search/city", response_model=WeatherQueryDetail, status_code=status.HTTP_201_CREATED)
async def search_weather_by_city(
    payload: WeatherSearchCityRequest, db: AsyncSession = Depends(get_db)
) -> WeatherQueryDetail:
    service = WeatherService(db)
    return await service.search_by_city(payload.city, payload.label)


@router.post(
    "/search/coordinates",
    response_model=WeatherQueryDetail,
    status_code=status.HTTP_201_CREATED,
)
async def search_weather_by_coordinates(
    payload: WeatherSearchCoordinatesRequest, db: AsyncSession = Depends(get_db)
) -> WeatherQueryDetail:
    service = WeatherService(db)
    return await service.search_by_coordinates(
        payload.latitude, payload.longitude, payload.label
    )


@router.post(
    "/search/current-location",
    response_model=WeatherQueryDetail,
    status_code=status.HTTP_201_CREATED,
)
async def search_weather_by_current_location(
    payload: WeatherSearchCoordinatesRequest, db: AsyncSession = Depends(get_db)
) -> WeatherQueryDetail:
    service = WeatherService(db)
    return await service.search_by_coordinates(
        payload.latitude,
        payload.longitude,
        payload.label,
        query_type="current_location",
    )


@router.get("", response_model=list[WeatherQueryRead])
async def list_weather_queries(db: AsyncSession = Depends(get_db)) -> list[WeatherQueryRead]:
    service = WeatherService(db)
    return await service.list_queries()


@router.get("/{query_id}", response_model=WeatherQueryDetail)
async def get_weather_query(
    query_id: int, db: AsyncSession = Depends(get_db)
) -> WeatherQueryDetail:
    service = WeatherService(db)
    return await service.get_query_detail(query_id)


@router.put("/{query_id}", response_model=WeatherQueryRead)
async def update_weather_query(
    query_id: int,
    payload: WeatherQueryUpdateRequest,
    db: AsyncSession = Depends(get_db),
) -> WeatherQueryRead:
    service = WeatherService(db)
    return await service.update_query(query_id, payload)


@router.delete("/{query_id}", response_model=MessageResponse)
async def delete_weather_query(
    query_id: int, db: AsyncSession = Depends(get_db)
) -> MessageResponse:
    service = WeatherService(db)
    await service.delete_query(query_id)
    return MessageResponse(message="Weather query deleted successfully.")
