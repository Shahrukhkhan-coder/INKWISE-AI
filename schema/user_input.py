from pydantic import BaseModel, Field, field_validator
from typing import Annotated
import base64
import binascii


class User_data_emnist(BaseModel):

    image : Annotated[str, Field(..., min_length=1, max_length=7_000_000, description='Base64 encoded image (PNG/JPEG) of ONE handwritten character. A data URL prefix such as "data:image/png;base64," is allowed')]

    @field_validator('image')
    @classmethod
    def validate_image(cls, value: str) -> str:

        # Accept both raw base64 and a full data URL coming from <canvas>.toDataURL()
        if value.startswith('data:'):
            if ',' not in value:
                raise ValueError('Malformed data URL')
            value = value.split(',', 1)[1]

        try:
            base64.b64decode(value, validate=True)
        except (binascii.Error, ValueError):
            raise ValueError('image must be a valid base64 encoded string')

        return value
