import pandera.pandas as pa
from datetime import date


# Allowed vehicle categories
VEHICLE_TYPES = [
    "mini-truck",
    "pickup",
    "van",
    "lcv",
    "mcv",
    "heavy-truck",
    "electric"
]

FUEL_TYPES = [
    "diesel",
    "petrol",
    "cng",
    "electric"
]

VEHICLE_STATUSES = [
    "active",
    "idle",
    "loading",
    "en-route",
    "delayed",
    "maintenance",
    "offline"
]


# FleetPilot Vehicle Data Schema
VEHICLE_SCHEMA = pa.DataFrameSchema(

    columns={

        "id": pa.Column(
            str,
            unique=True
        ),

        "registration": pa.Column(
            str,
            unique=True
        ),

        "manufacturer": pa.Column(str),

        "model": pa.Column(str),

        "year": pa.Column(
            int,
            checks=pa.Check.in_range(1980, date.today().year + 1)
        ),

        "type": pa.Column(
            str,
            checks=pa.Check.isin(VEHICLE_TYPES)
        ),

        "fuelType": pa.Column(
            str,
            checks=pa.Check.isin(FUEL_TYPES)
        ),

        "gvwKg": pa.Column(
            int,
            checks=pa.Check.gt(0)
        ),

        "payloadKg": pa.Column(
            int,
            checks=pa.Check.gt(0)
        ),

        "transmission": pa.Column(
            str,
            checks=pa.Check.isin(["manual", "automatic"])
        ),

        "driverId": pa.Column(
            str,
            nullable=True
        ),

        "status": pa.Column(
            str,
            checks=pa.Check.isin(VEHICLE_STATUSES)
        ),

        "speed": pa.Column(
            float,
            checks=pa.Check.ge(0)
        ),

        "fuelPercent": pa.Column(
            float,
            checks=pa.Check.in_range(0, 100)
        ),

        "healthScore": pa.Column(
            float,
            checks=pa.Check.in_range(0, 100)
        ),

    },

    checks=[
        pa.Check(
            lambda df: (
                df["payloadKg"] <= df["gvwKg"]
            ).all(),
            error="Payload cannot exceed gross vehicle weight."
        )
    ],

    strict=False,
    coerce=False

)