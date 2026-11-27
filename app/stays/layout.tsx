import type { Metadata } from "next";
import { Playfair_Display, Work_Sans } from "next/font/google";

// Playfair Display — display headings
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

// TEMPORARY: Work Sans as a stand-in for DS Sans until the woff2 files
// are dropped into /public/fonts/. To restore DS Sans, see the commented
// block at the bottom of this file.
const bodyFont = Work_Sans({
  subsets: ["latin"],
  variable: "--font-ds-sans",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mexicohomefinder.com"),
};

export default function StaysLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${playfair.variable} ${bodyFont.variable}`}>
      {children}
    </div>
  );
}

// -----------------------------------------------------------------------------
// When you have DS Sans woff2 files, delete the Work_Sans import above and
// replace `bodyFont` with this:
// -----------------------------------------------------------------------------
//
// import localFont from "next/font/local";
//
// const bodyFont = localFont({
//   src: [
//     { path: "../../public/fonts/DSSans-Regular.woff2", weight: "400", style: "normal" },
//     { path: "../../public/fonts/DSSans-Medium.woff2",  weight: "500", style: "normal" },
//   ],
//   variable: "--font-ds-sans",
//   display: "swap",
// });
