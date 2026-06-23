from fastapi import APIRouter

from app.schemas import MessageResponse


router = APIRouter(tags=["health"])


@router.get("/health", response_model=MessageResponse)
async def health_check() -> MessageResponse:
    return MessageResponse(message="WeatherAI Pro backend is healthy.")
