export interface Patient {
  uhid: string;
  fullName: string;
  dob: string;
  age: number;
  gender: string;
  bloodGroup: string;
  mobile: string;
  email: string;
  photoUrl?: string;
}

export interface PatientSearchResult extends Patient {
  hint?: string;
}

export function searchPatientsExtended(query: string): PatientSearchResult[] {
  const mockPatients: PatientSearchResult[] = [
    {
      uhid: "UHID-2026-0081",
      fullName: "Alice Jackson",
      dob: "1981-04-12",
      age: 45,
      gender: "Female",
      bloodGroup: "O-Positive",
      mobile: "9876543210",
      email: "alice@example.com",
      hint: "Surgical Ward Bed 4",
    },
    {
      uhid: "UHID-2026-0412",
      fullName: "Michael Thorne",
      dob: "1964-08-22",
      age: 62,
      gender: "Male",
      bloodGroup: "A-Positive",
      mobile: "9876543211",
      email: "michael@example.com",
      hint: "Ortho Ward Bed 12",
    },
  ];

  const q = query.trim().toLowerCase();
  if (!q) return [];
  return mockPatients.filter(
    (p) =>
      p.fullName.toLowerCase().includes(q) ||
      p.uhid.toLowerCase().includes(q)
  );
}

export function getPatientSearchHint(uhid: string): string | undefined {
  if (uhid === "UHID-2026-0081") return "Surgical Ward Bed 4";
  if (uhid === "UHID-2026-0412") return "Ortho Ward Bed 12";
  return undefined;
}
