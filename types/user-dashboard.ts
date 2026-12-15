export interface UserProfile {
  fullName: string;
  mobileNumber: string;
  nationalId: string | null;
  email: string | null;
  province: string | null;
  city: string | null;
  address: string | null;
}

export type EditableUserProfile = {
  [Key in keyof UserProfile]: string;
};

export type UserProfileValidationErrors = Partial<Record<keyof EditableUserProfile, string>>;

export type PolicyStatus = "active" | "pending-issue";

export interface UserPolicy {
  id: string;
  insuranceType: string;
  orderNumber: string;
  vehicleName: string;
  subjectLabel?: string;
  insurerName: string;
  expiryDate: string;
  status: PolicyStatus;
}

export interface UserOrder extends UserPolicy {
  createdAt: string;
}
