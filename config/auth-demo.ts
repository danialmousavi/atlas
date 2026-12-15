export interface DemoAccount {
  phone: string;
  fullName: string;
  nationalId: string | null;
}

export const demoAccount: DemoAccount = {
  phone: "09120000000",
  fullName: "کاربر نمونه",
  nationalId: null,
};

export const demoCode = "12345";
export const demoResendDelay = 15_000;
export const demoCodeLifetime = 120_000;
