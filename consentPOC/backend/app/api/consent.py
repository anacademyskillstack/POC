from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List
from .. import crud, schemas, models
from ..database import get_db
import os

router = APIRouter(prefix="/api/consent", tags=["consent"])

@router.post("/", response_model=schemas.ConsentFormResponse, status_code=201)
def create_consent(
    consent: schemas.ConsentFormCreate,
    request: Request,
    db: Session = Depends(get_db)
):
    """
    Create a new consent form with digital signature
    """
    # Check if patient already has a consent form
    existing = crud.get_consent_by_patient_id(db, consent.patient_id)
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"Consent form already exists for patient ID: {consent.patient_id}"
        )
    
    # Get client IP for audit trail
    ip_address = request.client.host
    
    # Create consent form
    try:
        db_consent = crud.create_consent_form(db, consent, ip_address)
        return db_consent
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating consent: {str(e)}")

@router.get("/{patient_id}", response_model=schemas.ConsentFormDetail)
def get_consent(patient_id: str, db: Session = Depends(get_db)):
    """
    Get consent form by patient ID
    """
    consent = crud.get_consent_by_patient_id(db, patient_id)
    if not consent:
        raise HTTPException(status_code=404, detail="Consent form not found")
    return consent

@router.get("/{patient_id}/signature")
def get_signature_image(patient_id: str, db: Session = Depends(get_db)):
    """
    Get signature image file
    """
    consent = crud.get_consent_by_patient_id(db, patient_id)
    if not consent:
        raise HTTPException(status_code=404, detail="Consent form not found")
    
    if not os.path.exists(consent.signature_path):
        raise HTTPException(status_code=404, detail="Signature file not found")
    
    return FileResponse(
        consent.signature_path,
        media_type="image/png",
        filename=f"signature_{patient_id}.png"
    )

@router.get("/{patient_id}/verify")
def verify_signature(patient_id: str, db: Session = Depends(get_db)):
    """
    Verify signature integrity
    """
    consent = crud.get_consent_by_patient_id(db, patient_id)
    if not consent:
        raise HTTPException(status_code=404, detail="Consent form not found")
    
    is_valid = crud.verify_signature_integrity(consent)
    
    return {
        "patient_id": patient_id,
        "signature_valid": is_valid,
        "signed_at": consent.signed_at,
        "verified_at": models.func.now()
    }

@router.get("/", response_model=List[schemas.ConsentFormResponse])
def list_consents(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """
    List all consent forms
    """
    consents = crud.get_all_consents(db, skip=skip, limit=limit)
    return consents