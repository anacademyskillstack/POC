
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface ConsentFormData {
  patient_id: string;
  patient_name: string;
  age: number;
  gender: string;
  contact_number: string;
  signature_data: string;
  consent_agreed: boolean;
  signed_at: string;
}

export const submitConsent = async (data: ConsentFormData) => {
  const response = await axios.post(`${API_BASE_URL}/api/consent`, data);
  return response.data;
};

export const getConsent = async (patientId: string) => {
  const response = await axios.get(`${API_BASE_URL}/api/consent/${patientId}`);
  return response.data;
};
