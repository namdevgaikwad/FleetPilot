
from typing import Any, Optional
from pydantic import BaseModel


class VehicleCreate(BaseModel):
    id: Optional[str] = None
    registration: str
    manufacturer: str
    model: str
    variant: Optional[str] = None
    year: int
    type: str
    fuelType: str

    engineCC: Optional[int] = None
    batteryKwh: Optional[float] = None

    gvwKg: float
    payloadKg: float
    transmission: Optional[str] = None

    mileageKmpl: Optional[float] = None
    rangeKm: Optional[float] = None

    driverId: Optional[str] = None
    status: str

    currentLocation: Optional[dict[str, Any]] = None
    currentLocationName: Optional[str] = None

    speed: float = 0
    heading: float = 0
    fuelPercent: float = 0
    batteryPercent: Optional[float] = None

    engineTempC: float = 0
    odometerKm: float = 0
    healthScore: float = 100

    currentShipmentId: Optional[str] = None
    routeId: Optional[str] = None

    routeWaypoints: Optional[list] = None
    routeProgress: float = 0


class VehicleUpdate(BaseModel):
    registration: Optional[str] = None
    manufacturer: Optional[str] = None
    model: Optional[str] = None
    variant: Optional[str] = None
    year: Optional[int] = None
    type: Optional[str] = None
    fuelType: Optional[str] = None
    engineCC: Optional[int] = None
    batteryKwh: Optional[float] = None
    gvwKg: Optional[float] = None
    payloadKg: Optional[float] = None
    transmission: Optional[str] = None
    mileageKmpl: Optional[float] = None
    rangeKm: Optional[float] = None
    driverId: Optional[str] = None
    status: Optional[str] = None
    currentLocation: Optional[dict[str, Any]] = None
    currentLocationName: Optional[str] = None
    speed: Optional[float] = None
    heading: Optional[float] = None
    fuelPercent: Optional[float] = None
    batteryPercent: Optional[float] = None
    engineTempC: Optional[float] = None
    odometerKm: Optional[float] = None
    healthScore: Optional[float] = None
    currentShipmentId: Optional[str] = None
    routeId: Optional[str] = None
    routeWaypoints: Optional[list] = None
    routeProgress: Optional[float] = None
