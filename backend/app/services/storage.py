import uuid
from pathlib import Path

from app.services.privacy import process_image


class LocalImageStorage:
    def __init__(self, root: Path, max_bytes: int) -> None:
        self.root = root.resolve()
        self.max_bytes = max_bytes
        (self.root / "private").mkdir(parents=True, exist_ok=True)
        (self.root / "blurred").mkdir(parents=True, exist_ok=True)

    def save_upload(self, raw: bytes, max_bytes: int | None = None) -> tuple[str, str]:
        processed = process_image(raw, max_bytes or self.max_bytes)
        key = str(uuid.uuid4())
        private_file = self.root / "private" / f"{key}.jpg"
        blurred_file = self.root / "blurred" / f"{key}.jpg"
        private_file.write_bytes(processed.private_jpeg)
        blurred_file.write_bytes(processed.blurred_jpeg)
        return str(private_file), str(blurred_file)
