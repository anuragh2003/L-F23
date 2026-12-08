import io

from PIL import Image, ImageChops

from app.services.privacy import process_image


def test_image_processor_reencodes_and_blurs_derivative() -> None:
    source = Image.new("RGB", (64, 64), "white")
    for x in range(24, 40):
        for y in range(24, 40):
            source.putpixel((x, y), (0, 0, 0))
    buffer = io.BytesIO()
    source.save(buffer, format="PNG")

    result = process_image(buffer.getvalue(), 1024 * 1024)
    private = Image.open(io.BytesIO(result.private_jpeg))
    blurred = Image.open(io.BytesIO(result.blurred_jpeg))
    assert private.format == "JPEG"
    assert "exif" not in private.info
    assert ImageChops.difference(private, blurred).getbbox() is not None


def test_image_processor_rejects_oversize_and_non_image() -> None:
    for payload, maximum in ((b"x" * 20, 10), (b"not an image", 100)):
        try:
            process_image(payload, maximum)
        except ValueError:
            pass
        else:
            raise AssertionError("Unsafe image payload was accepted.")
