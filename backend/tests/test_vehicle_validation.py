import pandas as pd

from app.validation.validators.vehicle_validator import validate_vehicles


# Sample FleetPilot vehicle records
vehicles = pd.DataFrame([

    {
        "id": "V001",
        "registration": "MH12AB1234",
        "manufacturer": "Tata",
        "model": "407",
        "year": 2022,
        "type": "mini-truck",
        "fuelType": "diesel",
        "gvwKg": 5000,
        "payloadKg": 2500,
        "transmission": "manual",
        "driverId": "D001",
        "status": "active",
        "speed": 45.0,
        "fuelPercent": 75.0,
        "healthScore": 90.0
    },

    {
        "id": "V002",
        "registration": "MH14CD5678",
        "manufacturer": "Ashok Leyland",
        "model": "Dost",
        "year": 2023,
        "type": "pickup",
        "fuelType": "diesel",
        "gvwKg": 3000,
        "payloadKg": -500,
        "transmission": "manual",
        "driverId": "D002",
        "status": "active",
        "speed": 30.0,
        "fuelPercent": 60.0,
        "healthScore": 85.0
    },

    {
        "id": "V003",
        "registration": "MH12AB1234",
        "manufacturer": "Mahindra",
        "model": "Bolero",
        "year": 2021,
        "type": "pickup",
        "fuelType": "diesel",
        "gvwKg": 2500,
        "payloadKg": 1000,
        "transmission": "manual",
        "driverId": "D003",
        "status": "active",
        "speed": 40.0,
        "fuelPercent": 80.0,
        "healthScore": 95.0
    }

])


# Run validation
result = validate_vehicles(vehicles)


# Display validation summary
print("\n========== VALIDATION SUMMARY ==========")

for key, value in result["summary"].items():
    print(f"{key}: {value}")


# Display valid records
print("\n========== VALID RECORDS ==========")

print(result["valid_data"][["id", "registration"]])


# Display invalid records
print("\n========== INVALID RECORDS ==========")

print(result["invalid_data"][["id", "registration", "validation_errors"]])