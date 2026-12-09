
import hashlib
import math
import re


VECTOR_SIZE = 384


def embed_text(text: str) -> list[float]:
    """
    Lightweight deterministic feature-hashing embedding.
    Does not require an external API or downloaded AI model.
    """
    vector = [0.0] * VECTOR_SIZE

    words = re.findall(r"[a-zA-Z0-9]+", text.lower())

    for word in words:
        digest = hashlib.blake2b(
            word.encode("utf-8"),
            digest_size=8
        ).digest()

        number = int.from_bytes(digest, "big")
        index = number % VECTOR_SIZE
        sign = 1.0 if (number >> 8) % 2 else -1.0

        vector[index] += sign

    magnitude = math.sqrt(sum(x * x for x in vector))

    if magnitude:
        vector = [x / magnitude for x in vector]

    return vector


def split_text(text: str, chunk_size=1200, overlap=200):
    chunks = []
    start = 0

    while start < len(text):
        end = min(start + chunk_size, len(text))
        chunk = text[start:end].strip()

        if chunk:
            chunks.append(chunk)

        if end >= len(text):
            break

        start = end - overlap

    return chunks
