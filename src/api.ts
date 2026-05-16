const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export type PropertyPayload = {
  property_name: string;
  address: string;
  room_type: string;
  move_in_date: string;
};

export type EvidencePayload = {
  property_id?: string | null;
  area: string;
  condition_type: string;
  description: string;
  severity: string;
  photo_url?: string;
  notes?: string;
};

async function handleResponse(response: Response) {
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "API request failed");
  }

  return response.json();
}

export async function createProperty(data: PropertyPayload) {
  const response = await fetch(`${API_BASE_URL}/properties`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return handleResponse(response);
}

export async function getProperties() {
  const response = await fetch(`${API_BASE_URL}/properties`);
  return handleResponse(response);
}

export async function createEvidence(data: EvidencePayload) {
  const response = await fetch(`${API_BASE_URL}/evidence`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return handleResponse(response);
}

export async function getEvidenceRecords() {
  const response = await fetch(`${API_BASE_URL}/evidence`);
  return handleResponse(response);
}