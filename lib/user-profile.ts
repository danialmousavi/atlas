import type { EditableUserProfile, UserProfile } from "@/types/user-dashboard";

export function toEditableUserProfile(profile: UserProfile): EditableUserProfile {
  return Object.fromEntries(
    Object.entries(profile).map(([key, value]) => [key, value ?? ""]),
  ) as EditableUserProfile;
}
