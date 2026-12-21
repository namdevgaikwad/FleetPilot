import json
import pandas as pd

from typing import Any
from fastapi import APIRouter, HTTPException

from app.validation.validators.vehicle_validator import validate_vehicles

router = APIRouter(prefix="/api/vehicles", tags=["Vehicles"])


@router.post("/validate")
def validate_vehicle_records(records: list[dict[str, Any]]):

    if not records:
        raise HTTPException(
            status_code=400,
            detail="No vehicle records provided."
        )

    try:
        dataframe = pd.DataFrame(records)

        result = validate_vehicles(dataframe)

        return {
            "summary": result["summary"],
            "valid_records": json.loads(
                result["valid_data"].to_json(orient="records")
            ),
            "invalid_records": json.loads(
                result["invalid_data"].to_json(orient="records")
            )
        }

    except Exception as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )