"""Pictures (CR-15): profile photos, and the logos and covers of companies and universities.

An upload is decoded and saved again as WebP, so its metadata (such as the place a photo was taken) never leaves
the server, a crafted file never reaches another user, and the stored copy is no bigger than its place in the app
needs. Pictures are served by an address that cannot be guessed (`/api/v1/media/<id>`), which the API gives only
to callers allowed to see the record; a new picture gets a new address, and the replaced one is deleted."""
import io
import uuid
from datetime import datetime

from PIL import Image, ImageOps, UnidentifiedImageError
from sqlalchemy.orm import Session

from app.core import clock, files
from app.core.errors import ApiError
from app.models import StoredFile, User

MAX_MB = 5
MAX_PIXELS = 40_000_000  # refuse decompression bombs before decoding
# purpose: (box in pixels, crop to the box). Photos are square; logos keep their shape and transparency.
SIZES = {"photo": ((512, 512), True), "logo": ((512, 512), False), "cover": ((1600, 900), False)}
ROUTE = "/api/v1/media/"


def url(file_id: uuid.UUID | None) -> str | None:
    """The address of a picture for the app, or None when there is none."""
    return f"{ROUTE}{file_id}" if file_id else None


def process(data: bytes, purpose: str) -> bytes:
    """Decode a PNG, JPEG, or WebP upload and return it as a WebP of the size its purpose needs."""
    box, crop = SIZES[purpose]
    try:
        with Image.open(io.BytesIO(data)) as img:
            if img.format not in ("PNG", "JPEG", "WEBP"):
                raise ApiError(415, "UNSUPPORTED_FILE_TYPE")
            if img.width * img.height > MAX_PIXELS:
                raise ApiError(413, "FILE_TOO_LARGE", max_mb=MAX_MB)
            img.load()
            img = ImageOps.exif_transpose(img)
            keep_alpha = purpose == "logo" and (img.mode in ("RGBA", "LA") or "transparency" in img.info)
            img = img.convert("RGBA" if keep_alpha else "RGB")
            if crop:
                img = ImageOps.fit(img, box, Image.Resampling.LANCZOS, centering=(0.5, 0.4))
            elif purpose == "logo":  # centred on a square with a margin, so every logo fills its tile the same way
                img.thumbnail((box[0] * 7 // 8, box[1] * 7 // 8), Image.Resampling.LANCZOS)
                tile = Image.new(img.mode, box, (255, 255, 255, 0) if keep_alpha else (255, 255, 255))
                tile.paste(img, ((box[0] - img.width) // 2, (box[1] - img.height) // 2))
                img = tile
            else:
                img.thumbnail(box, Image.Resampling.LANCZOS)
            out = io.BytesIO()
            img.save(out, "WEBP", quality=86, method=4)
            return out.getvalue()
    except ApiError:
        raise
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError) as exc:
        raise ApiError(415, "UNSUPPORTED_FILE_TYPE") from exc


def store(db: Session, data: bytes, purpose: str, uploader: User | None) -> StoredFile:
    return files.save_bytes(db, process(data, purpose), files.WEBP, f"{purpose}.webp", purpose, uploader)


def discard(db: Session, file_id: uuid.UUID | None, now: datetime | None = None) -> None:
    """Delete a replaced or removed picture from storage and mark its record purged."""
    f = db.get(StoredFile, file_id) if file_id else None
    if f is None or f.purged_at is not None:
        return
    files.storage().delete(f.storage_key)
    f.purged_at = now or clock.now()
