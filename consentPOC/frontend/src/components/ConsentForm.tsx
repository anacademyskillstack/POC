import React, { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface PatientInfo {
  patientId: string;
  patientName: string;
  age: string;
  gender: string;
  contactNumber: string;
}

const ConsentForm: React.FC = () => {
  const sigPad = useRef<SignatureCanvas>(null);
  const [isSigned, setIsSigned] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [savedSignature, setSavedSignature] = useState<string | null>(null);
  
  const [patientInfo, setPatientInfo] = useState<PatientInfo>({
    patientId: '',
    patientName: '',
    age: '',
    gender: 'male',
    contactNumber: ''
  });

  const clearSignature = () => {
    sigPad.current?.clear();
    setIsSigned(false);
    setSavedSignature(null);
  };

  const saveSignature = () => {
    if (sigPad.current && !sigPad.current.isEmpty()) {
      const signatureData = sigPad.current.toDataURL('image/png');
      setSavedSignature(signatureData);
      setIsSigned(true);
      setShowSignatureModal(false);
    } else {
      alert('कृपया स्वाक्षरी करा / Please provide signature');
    }
  };

  const openSignatureModal = () => {
    setShowSignatureModal(true);
  };

  const handleSignatureEnd = () => {
    if (sigPad.current && !sigPad.current.isEmpty()) {
      setIsSigned(true);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setPatientInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = (): boolean => {
    if (!patientInfo.patientName.trim()) {
      alert('कृपया रुग्णाचे नाव प्रविष्ट करा / Please enter patient name');
      return false;
    }
    if (!patientInfo.age || parseInt(patientInfo.age) < 1) {
      alert('कृपया वैध वय प्रविष्ट करा / Please enter valid age');
      return false;
    }
    if (!patientInfo.contactNumber.trim() || patientInfo.contactNumber.length !== 10) {
      alert('कृपया वैध 10 अंकी मोबाईल नंबर प्रविष्ट करा / Please enter valid 10-digit mobile number');
      return false;
    }
    if (!consentAgreed) {
      alert('कृपया संमती अटी स्वीकारा / Please agree to consent terms');
      return false;
    }
    if (!isSigned || sigPad.current?.isEmpty()) {
      alert('कृपया स्वाक्षरी करा / Please provide signature');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Use saved signature data instead of reading from canvas
      const signatureDataUrl = savedSignature;
      
      // Validate signature data exists
      if (!signatureDataUrl) {
        alert('त्रुटी: स्वाक्षरी डेटा उपलब्ध नाही / Error: Signature data not available');
        return;
      }
      
      const formData = {
        patient_id: patientInfo.patientId || `PAT${Date.now()}`,
        patient_name: patientInfo.patientName,
        age: parseInt(patientInfo.age),
        gender: patientInfo.gender,
        contact_number: patientInfo.contactNumber,
        signature_data: signatureDataUrl,
        consent_agreed: consentAgreed,
        signed_at: new Date().toISOString()
      };

      // Submit to backend API
      const response = await axios.post(`${API_BASE_URL}/api/consent`, formData);
      console.log('Consent submitted successfully:', response.data);
      
      setSubmitSuccess(true);
      setTimeout(() => resetForm(), 3000);
      
    } catch (error) {
      console.error('Error submitting consent form:', error);
      alert('त्रुटी: फॉर्म सबमिट करताना त्रुटी / Error: Failed to submit form');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setPatientInfo({
      patientId: '',
      patientName: '',
      age: '',
      gender: 'male',
      contactNumber: ''
    });
    clearSignature();
    setConsentAgreed(false);
    setSubmitSuccess(false);
    setShowSignatureModal(false);
    setSavedSignature(null);
  };

  if (submitSuccess) {
    return (
      <div className="container mt-5">
        <div className="card border-success">
          <div className="card-body text-center py-5">
            <div className="text-success mb-3">
              <svg width="64" height="64" fill="currentColor" viewBox="0 0 16 16">
                <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
              </svg>
            </div>
            <h3 className="text-success mb-3">संमती यशस्वीरित्या नोंदवली!</h3>
            <h4 className="text-success mb-4">Consent Submitted Successfully!</h4>
            <p className="text-muted">रुग्ण ID: {patientInfo.patientId || 'Generated'}</p>
            <button className="btn btn-primary mt-3" onClick={resetForm}>
              नवीन संमती फॉर्म / New Consent Form
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4 mb-5">
      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white">
          <h4 className="mb-0">नाशिक डायलिसिस केंद्र फाउंडेशन</h4>
          <p className="mb-0 small">Nashik Dialysis Center Foundation</p>
        </div>
        
        <div className="card-body">
          <h5 className="card-title text-center mb-4">
            डायलिसिस उपचार संमती फॉर्म<br/>
            <span className="text-muted small">Dialysis Treatment Consent Form</span>
          </h5>

          <div className="mb-4">
            <h6 className="border-bottom pb-2">रुग्ण माहिती / Patient Information</h6>
            
            <div className="row g-3 mt-2">
              <div className="col-md-6">
                <label className="form-label">
                  रुग्ण ID (ऐच्छिक) / Patient ID (Optional)
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="patientId"
                  value={patientInfo.patientId}
                  onChange={handleInputChange}
                  placeholder="PAT001"
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  रुग्णाचे नाव / Patient Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="patientName"
                  value={patientInfo.patientName}
                  onChange={handleInputChange}
                  placeholder="संपूर्ण नाव प्रविष्ट करा"
                />
              </div>

              <div className="col-md-4">
                <label className="form-label">
                  वय / Age <span className="text-danger">*</span>
                </label>
                <input
                  type="number"
                  className="form-control"
                  name="age"
                  value={patientInfo.age}
                  onChange={handleInputChange}
                  min="1"
                  max="120"
                  placeholder="वय"
                />
              </div>

              <div className="col-md-4">
                <label className="form-label">
                  लिंग / Gender <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select"
                  name="gender"
                  value={patientInfo.gender}
                  onChange={handleInputChange}
                >
                  <option value="male">पुरुष / Male</option>
                  <option value="female">स्त्री / Female</option>
                  <option value="other">इतर / Other</option>
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label">
                  संपर्क नंबर / Contact Number <span className="text-danger">*</span>
                </label>
                <input
                  type="tel"
                  className="form-control"
                  name="contactNumber"
                  value={patientInfo.contactNumber}
                  onChange={handleInputChange}
                  maxLength={10}
                  placeholder="10 अंकी नंबर"
                />
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h6 className="border-bottom pb-2">संमती अटी / Consent Terms</h6>
            
            <div className="bg-light p-3 rounded mt-3" style={{maxHeight: '250px', overflowY: 'auto'}}>
              <div className="mb-3">
                <h6>मराठी / Marathi</h6>
                <ul className="small">
                  <li>मी डायलिसिस उपचाराशी संबंधित सर्व माहिती समजून घेतली आहे.</li>
                  <li>मला या उपचाराचे फायदे आणि संभाव्य धोके स्पष्ट करण्यात आले आहेत.</li>
                  <li>मी स्वेच्छेने या उपचारासाठी संमती देत आहे.</li>
                  <li>मी आवश्यक तपासण्या आणि उपचार योजनेचे पालन करेन.</li>
                  <li>मी माझी वैद्यकीय माहिती उपचार हेतूसाठी शेअर करण्यास संमती देतो.</li>
                </ul>
              </div>
              
              <div>
                <h6>English</h6>
                <ul className="small">
                  <li>I have understood all information related to dialysis treatment.</li>
                  <li>The benefits and potential risks of this treatment have been explained to me.</li>
                  <li>I am voluntarily consenting to this treatment.</li>
                  <li>I will comply with necessary tests and treatment plans.</li>
                  <li>I consent to sharing my medical information for treatment purposes.</li>
                </ul>
              </div>
            </div>

            <div className="form-check mt-3">
              <input
                className="form-check-input"
                type="checkbox"
                id="consentCheck"
                checked={consentAgreed}
                onChange={(e) => setConsentAgreed(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="consentCheck">
                <strong>मी वरील सर्व अटी वाचल्या आहेत आणि मान्य करतो</strong><br/>
                <span className="small text-muted">I have read and agree to all the above terms</span>
              </label>
            </div>
          </div>

          <div className="mb-4">
            <h6 className="border-bottom pb-2">स्वाक्षरी / Signature <span className="text-danger">*</span></h6>
            
            <div className="mt-3">
              {isSigned ? (
                <div className="border border-2 rounded p-3 bg-light">
                  <p className="text-success mb-2">✓ स्वाक्षरी केलेली / Signature Captured</p>
                  {savedSignature && (
                    <img 
                      src={savedSignature} 
                      alt="Signature preview" 
                      className="border mb-2"
                      style={{maxWidth: '300px', maxHeight: '100px'}}
                    />
                  )}
                  <div>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={openSignatureModal}
                    >
                      स्वाक्षरी बदला / Change Signature
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={openSignatureModal}
                >
                  स्वाक्षरी करा / Click to Sign
                </button>
              )}
            </div>
          </div>

          {/* Signature Modal */}
          {showSignatureModal && (
            <div 
              className="modal show d-block" 
              style={{backgroundColor: 'rgba(0,0,0,0.5)'}}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setShowSignatureModal(false);
                }
              }}
            >
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">स्वाक्षरी करा / Sign Here</h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setShowSignatureModal(false)}
                    ></button>
                  </div>
                  <div className="modal-body">
                    <div 
                      className="border border-2 rounded bg-white position-relative"
                      style={{touchAction: 'none'}}
                    >
                      <SignatureCanvas
                        ref={sigPad}
                        canvasProps={{
                          className: 'w-100',
                          style: { height: '300px', cursor: 'crosshair' }
                        }}
                        backgroundColor="rgb(255, 255, 255)"
                        penColor="rgb(0, 0, 139)"
                        onEnd={handleSignatureEnd}
                      />
                      <div 
                        className="position-absolute text-muted"
                        style={{
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          pointerEvents: 'none',
                          opacity: sigPad.current?.isEmpty() !== false ? 0.3 : 0,
                          fontSize: '1.2rem'
                        }}
                      >
                        स्क्रीनवर स्वाक्षरी करा / Sign on screen
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={clearSignature}
                    >
                      पुसा / Clear
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={saveSignature}
                    >
                      जतन करा / Save Signature
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="d-grid gap-2">
            <button
              className="btn btn-primary btn-lg"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  सबमिट करत आहे... / Submitting...
                </>
              ) : (
                <>संमती सबमिट करा / Submit Consent</>
              )}
            </button>
          </div>
        </div>

        <div className="card-footer text-muted small text-center">
          तारीख / Date: {new Date().toLocaleDateString('en-IN')} | 
          वेळ / Time: {new Date().toLocaleTimeString('en-IN')}
        </div>
      </div>
    </div>
  );
};

export default ConsentForm;