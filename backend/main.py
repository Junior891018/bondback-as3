from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from database import insert_record, get_records

app = FastAPI(title="BondBack AS3 Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PropertyCreate(BaseModel):
    property_name: str
    address: str
    room_type: str
    move_in_date: str


class EvidenceCreate(BaseModel):
    property_id: str | None = None
    area: str
    condition_type: str
    description: str
    severity: str
    photo_url: str | None = None
    notes: str | None = None


@app.get("/")
def root():
    return {"message": "BondBack AS3 Backend is running"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/properties")
def create_property(property_data: PropertyCreate):
    try:
        result = insert_record("properties", property_data.model_dump())
        return {
            "message": "Property saved successfully",
            "data": result,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/properties")
def read_properties():
    try:
        result = get_records("properties")
        return {"data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/evidence")
def create_evidence(evidence_data: EvidenceCreate):
    try:
        result = insert_record("evidence_records", evidence_data.model_dump(exclude_none=True))
        return {
            "message": "Evidence saved successfully",
            "data": result,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/evidence")
def read_evidence():
    try:
        result = get_records("evidence_records")
        return {"data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))