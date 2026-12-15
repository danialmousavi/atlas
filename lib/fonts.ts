import localFont from "next/font/local";

export const modam = localFont({
  src: [
    { path: "../public/fonts/modam/Modam-Medium.ttf", weight: "500", style: "normal" },
    { path: "../public/fonts/modam/Modam-Bold.ttf", weight: "700", style: "normal" },
    { path: "../public/fonts/modam/Modam-ExtraBold.ttf", weight: "800", style: "normal" },
  ],
  variable: "--font-modam",
  display: "swap",
});

// These are the actual font files supplied in the iransans folder.
export const iranYekan = localFont({
  src: [
    {
      path: "../public/fonts/iransans/IRANYekanXFaNum-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    { path: "../public/fonts/iransans/IRANYekanXFaNum-Medium.ttf", weight: "500", style: "normal" },
    { path: "../public/fonts/iransans/IRANYekanXFaNum-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-iranyekan",
  display: "swap",
});
