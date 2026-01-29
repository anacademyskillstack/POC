# app/models.py
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from sqlalchemy.sql import func
from .database import Base

class ConsentForm(Base):
    __tablename__ = "consent_forms"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(String(50), unique=True, index=True, nullable=False)
    patient_name = Column(String(200), nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String(20), nullable=False)
    contact_number = Column(String(15), nullable=False)
    signature_path = Column(String(500), nullable=False)  # File path to signature image
    signature_hash = Column(String(64), nullable=False)  # SHA-256 hash for integrity
    consent_agreed = Column(Boolean, default=True, nullable=False)
    signed_at = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    ip_address = Column(String(45))  # For audit trail
    is_active = Column(Boolean, default=True)