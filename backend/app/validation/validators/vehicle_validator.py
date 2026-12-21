import pandas as pd
import pandera.pandas as pa

from app.validation.schemas.vehicle_schema import VEHICLE_SCHEMA


def validate_vehicles(data: pd.DataFrame) -> dict:
    """
    Validate FleetPilot vehicle records.

    Returns valid records, invalid records
    and a validation summary.
    """

    if data.empty:
        return {
            "valid_data": data.copy(),
            "invalid_data": data.copy(),
            "summary": {
                "total_records": 0,
                "valid_records": 0,
                "invalid_records": 0,
                "status": "No data available"
            }
        }

    valid_indices = []
    invalid_records = []

    # Identify duplicate vehicle IDs and registrations
    duplicate_ids = data["id"].duplicated(keep=False)
    duplicate_registrations = data["registration"].duplicated(keep=False)

    # Validate each vehicle independently
    for index, row in data.iterrows():

        errors = []

        if duplicate_ids.loc[index]:
            errors.append("Duplicate vehicle ID")

        if duplicate_registrations.loc[index]:
            errors.append("Duplicate registration number")

        try:
            VEHICLE_SCHEMA.validate(
                data.loc[[index]],
                lazy=True
            )

        except pa.errors.SchemaErrors as exc:
            errors.extend(
                exc.failure_cases["check"].dropna().astype(str).unique().tolist()
            )

        except pa.errors.SchemaError as exc:
            errors.append(str(exc))

        if errors:
            invalid_records.append({
                "index": index,
                "record": row.to_dict(),
                "errors": list(set(errors))
            })

        else:
            valid_indices.append(index)

    valid_data = data.loc[valid_indices].copy()

    invalid_data = pd.DataFrame([
        {
            **record["record"],
            "validation_errors": "; ".join(record["errors"])
        }
        for record in invalid_records
    ])

    total = len(data)
    valid_count = len(valid_data)
    invalid_count = len(invalid_data)

    return {
        "valid_data": valid_data,
        "invalid_data": invalid_data,
        "summary": {
            "total_records": total,
            "valid_records": valid_count,
            "invalid_records": invalid_count,
            "validation_rate": round(
                (valid_count / total) * 100, 2
            ),
            "status": "Completed"
        }
    }
