
from typing import Optional
from pydantic import BaseModel


class DriverCreate(BaseModel):
    id: Optional[str] = None
    name: str
    phone: str
    licenseNo: str
    licenseCategory: str
    licenseExpiry: str
    vehicleId: Optional[str] = None
    status: str
    rating: float = 0
    tripsCompleted: int = 0
    safetyScore: int = 0
    onTimeRate: int = 0
    currentLocationName: str
    currentShipmentId: Optional[str] = None
    joinDate: str


class DriverUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    licenseNo: Optional[str] = None
    licenseCategory: Optional[str] = None
    licenseExpiry: Optional[str] = None
    vehicleId: Optional[str] = None
    status: Optional[str] = None
    rating: Optional[float] = None
    tripsCompleted: Optional[int] = None
    safetyScore: Optional[int] = None
    onTimeRate: Optional[int] = None
    currentLocationName: Optional[str] = None
    currentShipmentId: Optional[str] = None
    joinDate: Optional[str] = None
