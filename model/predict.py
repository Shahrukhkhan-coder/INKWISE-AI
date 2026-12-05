import base64
import io
from pathlib import Path

import numpy as np
from PIL import Image
import keras

MODEL_PATH = Path(__file__).resolve().parent / 'emnist_model.keras'

emnist_model = keras.models.load_model(MODEL_PATH)

# EMNIST "byclass" has 62 classes: 0-9, then A-Z, then a-z (same order as tfds emnist/byclass)
CLASS_LABELS = (
    [str(i) for i in range(10)]
    + [chr(c) for c in range(ord('A'), ord('Z') + 1)]
    + [chr(c) for c in range(ord('a'), ord('z') + 1)]
)

INK_THRESHOLD = 0.2   # fraction of max brightness counted as "ink" when cropping
TARGET_SIZE = 28      # EMNIST image size
CHAR_SIZE = 24        # character is scaled to 24px and centred inside 28px (2px border, like EMNIST)


def preprocess_image(image_b64: str) -> np.ndarray:
    """Turn a user image into the exact format the model was trained on:
    white character on black background, 28x28, scaled to 0-1, shape (1, 28, 28, 1).
    """

    if image_b64.startswith('data:'):
        image_b64 = image_b64.split(',', 1)[1]

    try:
        img = Image.open(io.BytesIO(base64.b64decode(image_b64)))
        img.load()
    except Exception:
        raise ValueError('The data sent is not a valid image (use PNG or JPEG)')

    # Transparent pixels (e.g. PNG from a canvas) are treated as white paper
    if img.mode in ('RGBA', 'LA') or 'transparency' in img.info:
        rgba = img.convert('RGBA')
        background = Image.new('RGBA', rgba.size, (255, 255, 255, 255))
        img = Image.alpha_composite(background, rgba)

    gray = np.asarray(img.convert('L'), dtype=np.float32) / 255.0

    # EMNIST is light ink on a dark background. If the border of the image is
    # bright (black ink on white paper), invert it.
    border = np.concatenate([gray[0, :], gray[-1, :], gray[:, 0], gray[:, -1]])
    if np.median(border) > 0.5:
        gray = 1.0 - gray

    # Crop tightly around the character
    gray = gray - gray.min()
    peak = gray.max()
    if peak < 0.05:
        raise ValueError('No character found in the image')
    gray = gray / peak

    rows = np.where((gray > INK_THRESHOLD).any(axis=1))[0]
    cols = np.where((gray > INK_THRESHOLD).any(axis=0))[0]
    if rows.size == 0 or cols.size == 0:
        raise ValueError('No character found in the image')

    gray = gray[rows[0]:rows[-1] + 1, cols[0]:cols[-1] + 1]

    # Scale the longest side to CHAR_SIZE (keep aspect ratio) and centre on a 28x28 canvas
    h, w = gray.shape
    scale = CHAR_SIZE / max(h, w)
    new_w, new_h = max(1, round(w * scale)), max(1, round(h * scale))
    resized = Image.fromarray((gray * 255).astype(np.uint8)).resize((new_w, new_h), Image.LANCZOS)

    canvas = Image.new('L', (TARGET_SIZE, TARGET_SIZE), 0)
    canvas.paste(resized, ((TARGET_SIZE - new_w) // 2, (TARGET_SIZE - new_h) // 2))

    arr = np.asarray(canvas, dtype=np.float32) / 255.0

    # tfds emnist images are stored transposed (rows/cols swapped), and the model
    # was trained on them that way, so do the same here.
    arr = arr.T

    return arr.reshape(1, TARGET_SIZE, TARGET_SIZE, 1)


def predict_emnist(require_data: dict):

    model_input = preprocess_image(require_data['image'])

    probabilities = emnist_model.predict(model_input, verbose=0)[0]

    class_index = int(np.argmax(probabilities))

    return {
        'Class_Index': class_index,
        'Character': CLASS_LABELS[class_index],
        'Confidence': round(float(probabilities[class_index]), 4),
    }
