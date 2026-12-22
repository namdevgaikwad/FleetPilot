
from sqlalchemy.orm import Session
from app.database.models import Vehicle


def create_vehicle(db: Session, data: dict):
    vehicle = Vehicle(**data)

    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)

    return vehicle


def get_all_vehicles(db: Session):
    return db.query(Vehicle).all()


def get_vehicle_by_id(db: Session, vehicle_id: str):
    return db.query(Vehicle).filter(
        Vehicle.id == vehicle_id
    ).first()


def update_vehicle(db: Session, vehicle, update_data: dict):
    for key, value in update_data.items():
        setattr(vehicle, key, value)

    db.commit()
    db.refresh(vehicle)

    return vehicle


def delete_vehicle(db: Session, vehicle):
    db.delete(vehicle)
    db.commit()

    return True
