import bodyInsurance from "@/public/icons/bime-badane2.webp";
import thirdPartyInsurance from "@/public/icons/bime-shakhs-saleth2.webp";
import motorcycleInsurance from "@/public/icons/bime-shakhs-motor2.webp";
import lifeInsurance from "@/public/icons/bime-omr2.webp";
import healthInsurance from "@/public/icons/bime-salamat2.webp";
import mobileInsurance from "@/public/icons/bime-mobile2.webp";
import homeInsurance from "@/public/icons/bime-khane2.webp";
import allInsurance from "@/public/icons/all-bime2.webp";
import travelInsurance from "@/public/icons/travel.svg";

/** Static image imports refresh cached URLs whenever the supplied artwork changes. */
export const assets = {
  logo: "/logo.svg",
  fadeLogo: "/icons/fade-logo.svg",
  insuranceLogosDirectory: "/icons/insurance-logos",
  walletInstallments: "/icons/wallet-installments.svg",
  plateFrame: "/icons/frame.svg",
  academyMic: "/icons/mic.svg",
  trust: {
    license: "/icons/Insurance.svg", // Add the supplied official badge asset URL here.
    enamad: "/icons/enamad.svg", // Add the supplied official badge asset URL here.
  },
  icons: {
    agreement: "/icons/agreement.svg",
    user: "/icons/user.svg",
    userForm: "/icons/usesrform.svg",
    rocket: "/icons/start-up-02.svg",
    camera: "/icons/camera.svg",
    scale: "/icons/justice-scale-02.svg",
    dots: "/icons/dots.svg",
    runing: "/icons/runing.svg",
    squer: "/icons/squer.svg",
    tajob: "/icons/tajob.svg",
    helpSquare: "/icons/help-square.svg",
    road: "/icons/road.svg",
  },
  insurance: {
    body: bodyInsurance.src,
    thirdParty: thirdPartyInsurance.src,
    motorcycle: motorcycleInsurance.src,
    life: lifeInsurance.src,
    health: healthInsurance.src,
    mobile: mobileInsurance.src,
    home: homeInsurance.src,
    all: allInsurance.src,
    travel: travelInsurance.src,
  },
  benefits: {
    fastIssuance: "/icons/fast-insurance.svg",
    onlinePurchase: "/icons/laptop-insurance 1.svg",
    installments: "/icons/ghesti.svg",
    renewal: "/icons/taghvim.svg",
    renewalPointer: "/icons/calendar-pointer.svg",
  },
} as const;
