from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.export_service import ExportService


router = APIRouter(prefix="/export", tags=["export"])


@router.get("/{query_id}/csv")
async def export_query_csv(
    query_id: int, db: AsyncSession = Depends(get_db)
) -> FileResponse:
    service = ExportService(db)
    export = await service.export_query(query_id, "csv")
    return FileResponse(
        path=export.file_path,
        filename=export.file_name,
        media_type="text/csv",
    )


@router.get("/{query_id}/json")
async def export_query_json(
    query_id: int, db: AsyncSession = Depends(get_db)
) -> FileResponse:
    service = ExportService(db)
    export = await service.export_query(query_id, "json")
    return FileResponse(
        path=export.file_path,
        filename=export.file_name,
        media_type="application/json",
    )
