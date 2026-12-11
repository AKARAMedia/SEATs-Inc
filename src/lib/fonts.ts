import { Open_Sans, Roboto, Roboto_Slab } from "next/font/google";

// Site typography. Shared by both root layouts (src/app/[lang]/layout.tsx for the corporate site and
// src/app/in-numbers/layout.tsx for the recruiting "In numbers" page) so the two can never drift apart.
export const openSans = Open_Sans({ subsets: ["latin"], variable: "--font-open-sans", display: "swap" });
export const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-roboto", display: "swap" });
export const robotoSlab = Roboto_Slab({ subsets: ["latin"], weight: ["400"], variable: "--font-roboto-slab", display: "swap" });

/** Class list that declares every font CSS variable on <html>. */
export const FONT_VARIABLES = `${openSans.variable} ${roboto.variable} ${robotoSlab.variable}`;
