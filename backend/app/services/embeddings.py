import hashlib
import math
from collections import OrderedDict
from collections.abc import Callable


class EmbeddingCache:
    def __init__(self, capacity: int = 512) -> None:
        self._capacity = capacity
        self._values: OrderedDict[str, tuple[float, ...]] = OrderedDict()

    def get_or_create(self, image: bytes, embed: Callable[[bytes], tuple[float, ...]]) -> tuple[float, ...]:
        digest = hashlib.sha256(image).hexdigest()
        cached = self._values.get(digest)
        if cached is not None:
            self._values.move_to_end(digest)
            return cached
        vector = embed(image)
        self._values[digest] = vector
        if len(self._values) > self._capacity:
            self._values.popitem(last=False)
        return vector


def deterministic_embedding(data: bytes, dimensions: int = 32) -> tuple[float, ...]:
    if dimensions < 1:
        raise ValueError("Embedding dimensions must be positive.")
    digest = hashlib.sha512(data).digest()
    values = [digest[index % len(digest)] / 127.5 - 1 for index in range(dimensions)]
    magnitude = math.sqrt(sum(value * value for value in values))
    return tuple(value / magnitude for value in values) if magnitude else tuple(0.0 for _ in values)


def cosine_similarity(left: tuple[float, ...], right: tuple[float, ...]) -> float:
    if not left or len(left) != len(right):
        raise ValueError("Embedding vectors must have equal, non-zero dimensions.")
    left_norm = math.sqrt(sum(value * value for value in left))
    right_norm = math.sqrt(sum(value * value for value in right))
    if not left_norm or not right_norm:
        return 0.0
    return max(-1.0, min(1.0, sum(a * b for a, b in zip(left, right, strict=True)) / (left_norm * right_norm)))
