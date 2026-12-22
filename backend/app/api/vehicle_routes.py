
import json
import uuid
import pandas as pd

from typing import Any, Optional
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database.connection import get_db
from app.validation.validators.vehicle_validator import validate_vehicles

from app.schemas.vehicle import VehicleCreate, VehicleUpdate

from app.services.vehicle_service import (
    create_vehicle,
    get_all_vehicles,
    get_vehicle_by_id,
    update_vehicle,
    delete_vehicle,
)


router = APIRouter(prefix="/api/vehicles", tags=["Vehicles"])

@router.post("/")
def create_vehicle_api(data: VehicleCreate, db: Session = Depends(get_db)):
    vehicle_data = data.model_dump(exclude_unset=True)
    vehicle_data["id"] = vehicle_data.get("id") or str(uuid.uuid4())

    try:
        vehicle = create_vehicle(db, vehicle_data)
        return vehicle_to_dict(vehicle)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Vehicle already exists or duplicate registration."
        )


@router.get("/")
def list_vehicles(db: Session = Depends(get_db)):
    vehicles = get_all_vehicles(db)
    return [vehicle_to_dict(v) for v in vehicles]


@router.get("/{vehicle_id}")
def get_vehicle(vehicle_id: str, db: Session = Depends(get_db)):
    vehicle = get_vehicle_by_id(db, vehicle_id)

    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    return vehicle_to_dict(vehicle)


@router.put("/{vehicle_id}")
def update_vehicle_api(
    vehicle_id: str,
    data: VehicleUpdate,
    db: Session = Depends(get_db)
):
    vehicle = get_vehicle_by_id(db, vehicle_id)

    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    update_data = data.model_dump(exclude_unset=True)

    try:
        vehicle = update_vehicle(db, vehicle, update_data)
        return vehicle_to_dict(vehicle)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Vehicle update failed due to duplicate data."
        )


@router.delete("/{vehicle_id}")
def delete_vehicle_api(vehicle_id: str, db: Session = Depends(get_db)):
    vehicle = get_vehicle_by_id(db, vehicle_id)

    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    delete_vehicle(db, vehicle)
    return {"message": "Vehicle deleted successfully"}

# -----------------------------
# EXISTING VALIDATION API
# -----------------------------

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
