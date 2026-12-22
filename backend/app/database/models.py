
from sqlalchemy import Column, String, Integer, Float, JSON

from app.database.connection import Base


class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(String, primary_key=True, index=True)
    registration = Column(String, unique=True, nullable=False)
    manufacturer = Column(String, nullable=False)
    model = Column(String, nullable=False)
    variant = Column(String)

    year = Column(Integer, nullable=False)
    type = Column(String, nullable=False)
    fuelType = Column(String, nullable=False)

    engineCC = Column(Integer)
    batteryKwh = Column(Float)

    gvwKg = Column(Float, nullable=False)
    payloadKg = Column(Float, nullable=False)

    transmission = Column(String)

    mileageKmpl = Column(Float)
    rangeKm = Column(Float)

    driverId = Column(String)
    status = Column(String, nullable=False)

    currentLocation = Column(JSON)
    currentLocationName = Column(String)

    speed = Column(Float, default=0)
    heading = Column(Float, default=0)
    fuelPercent = Column(Float, default=0)
    batteryPercent = Column(Float)

    engineTempC = Column(Float, default=0)
    odometerKm = Column(Float, default=0)
    healthScore = Column(Float, default=100)

    currentShipmentId = Column(String)
    routeId = Column(String)

    routeWaypoints = Column(JSON)
    routeProgress = Column(Float, default=0)


class Driver(Base):
    __tablename__ = "drivers"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=False)

    licenseNo = Column(String, unique=True, nullable=False)
    licenseCategory = Column(String, nullable=False)
    licenseExpiry = Column(String, nullable=False)

    vehicleId = Column(String, nullable=True)
    status = Column(String, nullable=False)

    rating = Column(Float, default=0)
    tripsCompleted = Column(Integer, default=0)
    safetyScore = Column(Integer, default=0)
    onTimeRate = Column(Integer, default=0)

    currentLocationName = Column(String, nullable=False)
    currentShipmentId = Column(String, nullable=True)

    joinDate = Column(String, nullable=False)
