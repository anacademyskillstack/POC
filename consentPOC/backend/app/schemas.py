# app/schemas.py
from pydantic import BaseModel, Field, validator
from datetime import datetime
from typing import Optional

class ConsentFormCreate(BaseModel):
    patient_id: str = Field(..., min_length=1, max_length=50)
    patient_name: str = Field(..., min_length=1, max_length=200)
    age: int = Field(..., gt=0, lt=150)
    gender: str = Field(..., pattern="^(male|female|other)$")
    contact_number: str = Field(..., pattern="^[0-9]{10}$")
    signature_data: str  # Base64 encoded PNG
    consent_agreed: bool
    signed_at: datetime

    @validator('signature_data')
    def validate_signature(cls, v):
        if not v.startswith('data:image/png;base64,'):
            raise ValueError('Invalid signature format. Must be base64 PNG')
        return v

class ConsentFormResponse(BaseModel):
    id: int
    patient_id: str
    patient_name: str
    age: int
    gender: str
    contact_number: str
    consent_agreed: bool
    signed_at: datetime
    created_at: datetime
    
    class Config:
        from_attributes = True

class ConsentFormDetail(ConsentFormResponse):
    signature_path: str
    signature_hash: str
    ip_address: Optional[str] = None