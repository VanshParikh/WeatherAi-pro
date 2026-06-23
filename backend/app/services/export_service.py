import json
from pathlib import Path

import pandas as pd
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.models import Export
from app.services.weather_service import WeatherService


class ExportService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.settings = get_settings()
        self.weather_service = WeatherService(db)

    async def export_query(self, query_id: int, export_type: str) -> Export:
        detail = await self.weather_service.get_query_detail(query_id)

        export_dir = Path(self.settings.export_dir)
        export_dir.mkdir(parents=True, exist_ok=True)

        weather_df = pd.DataFrame(
            [
                {
                    "record_time": record.record_time.isoformat(),
                    "data_type": record.data_type,
                    "temperature": record.temperature,
                    "feels_like": record.feels_like,
                    "humidity": record.humidity,
                    "pressure": record.pressure,
                    "wind_speed": record.wind_speed,
                    "rainfall": record.rainfall,
                    "weather_main": record.weather_main,
                    "weather_description": record.weather_description,
                }
                for record in detail.weather_records
            ]
        )

        forecast_df = pd.DataFrame(
            [
                {
                    "forecast_time": item.forecast_time.isoformat(),
                    "model_type": item.model_type,
                    "predicted_temperature": item.predicted_temperature,
                    "predicted_rainfall": item.predicted_rainfall,
                    "predicted_humidity": item.predicted_humidity,
                    "lower_bound": item.lower_bound,
                    "upper_bound": item.upper_bound,
                }
                for item in detail.forecast_results
            ]
        )

        file_name = f"weather_query_{query_id}.{export_type}"
        file_path = export_dir / file_name

        if export_type == "csv":
            merged = pd.concat(
                {
                    "weather_records": weather_df,
                    "forecast_results": forecast_df,
                }
            )
            merged.to_csv(file_path)
        else:
            payload = {
                "query": detail.query.model_dump(mode="json"),
                "weather_records": weather_df.to_dict(orient="records"),
                "forecast_results": forecast_df.to_dict(orient="records"),
            }
            with file_path.open("w", encoding="utf-8") as export_file:
                json.dump(payload, export_file, indent=2)

        export = Export(
            query_id=query_id,
            export_type=export_type,
            file_name=file_name,
            file_path=str(file_path),
        )
        self.db.add(export)
        await self.db.commit()
        await self.db.refresh(export)

        return export
