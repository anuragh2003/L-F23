import io
import warnings
from dataclasses import dataclass

from PIL import Image, ImageFilter, ImageOps, UnidentifiedImageError


ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}


@dataclass(frozen=True)
class ProcessedImage:
    private_jpeg: bytes
    blurred_jpeg: bytes


def process_image(raw: bytes, max_bytes: int) -> ProcessedImage:
    if not raw or len(raw) > max_bytes:
        raise ValueError("Image is empty or exceeds the upload size limit.")
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            image = Image.open(io.BytesIO(raw))
            if image.format not in ALLOWED_IMAGE_FORMATS:
                raise ValueError("Only JPEG, PNG, and WebP images are supported.")
            image.verify()
            image = ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert("RGB")
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError, Image.DecompressionBombWarning) as error:
        raise ValueError("The uploaded file is not a safe, decodable image.") from error

    image.thumbnail((2048, 2048))
    private_buffer = io.BytesIO()
    image.save(private_buffer, format="JPEG", quality=88, optimize=True)
    blurred_buffer = io.BytesIO()
    image.filter(ImageFilter.GaussianBlur(radius=max(12, min(image.size) // 24))).save(
        blurred_buffer,
        format="JPEG",
        quality=78,
        optimize=True,
    )
    return ProcessedImage(private_buffer.getvalue(), blurred_buffer.getvalue())
