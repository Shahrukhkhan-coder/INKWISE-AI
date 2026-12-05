from pydantic import BaseModel, Field
from typing import Optional

class Prediction_response(BaseModel):

    Class_Index : Optional[int] = Field(default=None, description='The predicted EMNIST class index (0-61)')

    Character : Optional[str] = Field(default=None, description='The predicted character (0-9, A-Z, a-z)')

    Confidence : Optional[float] = Field(default=None, description='Model confidence for the predicted character (0-1)')
