
from fastapi import APIRouter, HTTPException

from app.schemas.shipment_prediction import ShipmentPredictionRequest
from app.ml.prediction_service import predict_shipment_delay


router = APIRouter(
    prefix="/api/v1/predictions",
    tags=["Shipment Predictions"]
)


@router.post("/shipment-delay")
def predict_delay(request: ShipmentPredictionRequest):
    try:
        prediction = predict_shipment_delay(
            request.model_dump()
        )

        return {
            "success": True,
            "data": prediction
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Shipment delay prediction failed."
        )
