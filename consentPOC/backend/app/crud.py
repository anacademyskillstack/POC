# app/crud.py
from sqlalchemy.orm import Session
from . import models, schemas
import base64
import hashlib
import os
from datetime import datetime
from pathlib import Path

def save_signature_image(patient_id: str, signature_data: str) -> tuple:
    """
    Save signature image to disk and return file path and hash
    """
    # Create signatures directory if it doesn't exist
    signatures_dir = Path("C:\dialysisconsent_signatures")
    signatures_dir.mkdir(exist_ok=True)
    
    # Extract base64 data (remove data:image/png;base64, prefix)
    image_data = signature_data.split(',')[1]
    image_bytes = base64.b64decode(image_data)
    
    # Generate hash for integrity verification
    signature_hash = hashlib.sha256(image_bytes).hexdigest()
    
    # Create filename with timestamp
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"{patient_id}_{timestamp}.png"
    file_path = signatures_dir / filename
    
    # Save image
    with open(file_path, 'wb') as f:
        f.write(image_bytes)
    
    return str(file_path), signature_hash

def create_consent_form(db: Session, consent: schemas.ConsentFormCreate, ip_address: str = None):
    """
    Create a new consent form with signature
    """
    # Save signature image
    signature_path, signature_hash = save_signature_image(
        consent.patient_id,
        consent.signature_data
    )
    
    # Create database record
    db_consent = models.ConsentForm(
        patient_id=consent.patient_id,
        patient_name=consent.patient_name,
        age=consent.age,
        gender=consent.gender,
        contact_number=consent.contact_number,
        signature_path=signature_path,
        signature_hash=signature_hash,
        consent_agreed=consent.consent_agreed,
        signed_at=consent.signed_at,
        ip_address=ip_address
    )
    
    db.add(db_consent)
    db.commit()
    db.refresh(db_consent)
    
    return db_consent

def get_consent_by_patient_id(db: Session, patient_id: str):
    """
    Retrieve consent form by patient ID
    """
    return db.query(models.ConsentForm).filter(
        models.ConsentForm.patient_id == patient_id,
        models.ConsentForm.is_active == True
    ).first()

def get_all_consents(db: Session, skip: int = 0, limit: int = 100):
    """
    Get all consent forms with pagination
    """
    return db.query(models.ConsentForm).filter(
        models.ConsentForm.is_active == True
    ).offset(skip).limit(limit).all()

def verify_signature_integrity(consent: models.ConsentForm) -> bool:
    """
    Verify signature hasn't been tampered with
    """
    try:
        with open(consent.signature_path, 'rb') as f:
            image_bytes = f.read()
        current_hash = hashlib.sha256(image_bytes).hexdigest()
        return current_hash == consent.signature_hash
    except Exception:
        return False