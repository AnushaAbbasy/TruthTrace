"""TruthTrace HTTP API.

Run this from the backend folder:

    uvicorn app.main:app --reload

This stage exposes a health check and a CSV preview. It does not connect
to MySQL and it does not run a sentiment model.
"""

from io import BytesIO

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.processing.reviews import ReviewDataError
from app.services.preview import build_review_preview

# Large enough for a classroom-sized review export, small enough to reject
# an accidental upload of an unrelated huge file.
MAX_UPLOAD_BYTES = 5 * 1024 * 1024

app = FastAPI(
    title="TruthTrace",
    summary="Product review analysis API",
    version="0.1.0",
)

# The React app will run on a different port. These origins let a local
# frontend call the API. Add the deployed frontend origin when that exists.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    """Confirm the API process is running."""
    return {"status": "ok", "service": "truthtrace"}


@app.post("/api/v1/reviews/preview")
async def preview_reviews(file: UploadFile = File(...)) -> dict:
    """Accept a CSV upload and return a real cleaning and rating summary.

    The response describes the file that was uploaded. It does not invent
    sentiment scores.
    """
    contents = await _read_csv_upload(file)
    try:
        return build_review_preview(BytesIO(contents), filename=file.filename or "upload.csv")
    except ReviewDataError as error:
        raise HTTPException(
            status_code=400,
            detail={"error": "invalid_reviews", "message": str(error)},
        ) from error


async def _read_csv_upload(file: UploadFile) -> bytes:
    """Check the file name, size, and encoding before Pandas reads it."""
    filename = file.filename or ""
    if not filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail={
                "error": "invalid_file",
                "message": "Upload a .csv file. Other file types are not accepted.",
            },
        )

    contents = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "file_too_large",
                "message": "The CSV is larger than 5 MB. Split it and try again.",
            },
        )
    if not contents.strip():
        raise HTTPException(
            status_code=400,
            detail={
                "error": "empty_file",
                "message": "The uploaded file is empty.",
            },
        )

    try:
        contents.decode("utf-8-sig")
    except UnicodeDecodeError as error:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "invalid_encoding",
                "message": "The CSV must be saved as UTF-8 text.",
            },
        ) from error

    return contents
