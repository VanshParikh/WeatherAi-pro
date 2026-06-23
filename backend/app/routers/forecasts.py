from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas import ForecastRunResponse
from app.services.forecast_service import ForecastService


router = APIRouter(prefix="/forecast", tags=["forecast"])


@router.post("/{query_id}", response_model=ForecastRunResponse, status_code=status.HTTP_201_CREATED)
async def run_forecast(
    query_id: int, db: AsyncSession = Depends(get_db)
) -> ForecastRunResponse:
    service = ForecastService(db)
    return await service.run_forecast(query_id)


@router.get("/{query_id}", response_model=ForecastRunResponse)
async def get_forecast(
    query_id: int, db: AsyncSession = Depends(get_db)
) -> ForecastRunResponse:
    service = ForecastService(db)
    return await service.get_forecast(query_id)
