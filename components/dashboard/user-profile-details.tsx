"use client";

import { useState, type FormEvent } from "react";
import { mockUserProfile } from "@/config/dashboard-mock-data";
import { Button } from "@/components/ui/button";
import { selectDemoSession } from "@/store/features/auth/auth-slice";
import { useAppSelector } from "@/store/hooks";
import { DashboardDataField } from "./dashboard-data-field";
import { DashboardTextField } from "./dashboard-text-field";
import { toEditableUserProfile } from "@/lib/user-profile";
import { validateUserProfile } from "@/lib/user-profile-validation";
import type {
  EditableUserProfile,
  UserProfile,
  UserProfileValidationErrors,
} from "@/types/user-dashboard";
import styles from "./user-profile-details.module.css";

const profileFields = [
  ["نام و نام خانوادگی", "fullName"],
  ["شماره موبایل", "mobileNumber"],
  ["کد ملی", "nationalId"],
  ["ایمیل", "email"],
  ["استان", "province"],
  ["شهر", "city"],
] as const;

/** Populate the dashboard profile from the account used in the demo. */
export function UserProfileDetails() {
  const account = useAppSelector(selectDemoSession);
  const initialProfile = account
    ? {
        ...mockUserProfile,
        fullName: account.fullName,
        mobileNumber: account.phone,
        nationalId: account.nationalId,
      }
    : mockUserProfile;

  return <ProfileEditor key={account?.phone} initialProfile={initialProfile} />;
}

/** Reset editor state when the demo account changes. */
function ProfileEditor({ initialProfile }: { initialProfile: UserProfile }) {
  const [profile, setProfile] = useState(() => toEditableUserProfile(initialProfile));
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState<UserProfileValidationErrors>({});

  const updateField = (key: keyof EditableUserProfile, value: string) => {
    setProfile((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateUserProfile(profile);
    if (Object.keys(nextErrors).length) return setErrors(nextErrors);
    setIsEditing(false);
  };

  return (
    <form className={styles.profileDetails} onSubmit={submit} noValidate>
      <div className={styles.fieldGrid}>
        {profileFields.map(([label, key]) =>
          isEditing ? (
            <DashboardTextField
              key={key}
              label={label}
              value={profile[key]}
              onChange={(value) => updateField(key, value)}
              error={errors[key]}
              inputMode={
                key === "mobileNumber" || key === "nationalId"
                  ? "numeric"
                  : key === "email"
                    ? "email"
                    : "text"
              }
            />
          ) : (
            <DashboardDataField key={key} label={label} value={profile[key]} />
          ),
        )}
        {isEditing ? (
          <DashboardTextField
            className={styles.addressField}
            label="آدرس"
            value={profile.address}
            onChange={(value) => updateField("address", value)}
            error={errors.address}
            multiline
          />
        ) : (
          <DashboardDataField
            className={styles.addressField}
            label="آدرس"
            value={profile.address}
          />
        )}
      </div>
      <div className={styles.actions}>
        <Button
          type={isEditing ? "submit" : "button"}
          onClick={
            isEditing
              ? undefined
              : (event) => {
                  event.preventDefault();
                  setIsEditing(true);
                }
          }
          variant={isEditing ? "primary" : "outline"}
          size="sm"
          endIcon={isEditing ? <SaveIcon /> : <EditIcon />}
        >
          {isEditing ? "ذخیره اطلاعات" : "ویرایش اطلاعات"}
        </Button>
      </div>
    </form>
  );
}

function EditIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m14.7 5.3 4 4M4 20l4.3-1 10-10a2.8 2.8 0 0 0-4-4l-10 10L4 20Z" />
    </svg>
  );
}

function SaveIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 3h12l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
      <path d="M7 3v6h9V3M7 21v-7h10v7" />
    </svg>
  );
}
