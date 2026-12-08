import localFont from "next/font/local";

// Self-hosted variable fonts (latin subset, from Fontsource — SIL OFL, see
// app/fonts/*-OFL.txt). Bundled with the site rather than loaded through
// next/font/google, so builds never depend on reaching Google Fonts.

export const fraunces = localFont({
  src: "../app/fonts/fraunces-latin-wght.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-fraunces",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const manrope = localFont({
  src: "../app/fonts/manrope-latin-wght.woff2",
  weight: "200 800",
  style: "normal",
  variable: "--font-manrope",
  display: "swap",
  adjustFontFallback: "Arial",
});
