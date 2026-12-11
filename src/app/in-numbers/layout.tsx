import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import JpLpFooter from "@/components/layout/JpLpFooter";
import JpLpHeader from "@/components/layout/JpLpHeader";
import PageTracker from "@/components/layout/PageTracker";
import { FONT_VARIABLES } from "@/lib/fonts";
import { isLang, LANG_COOKIE, type Lang } from "@/lib/i18n";
import { getPublicSettings } from "@/lib/settings";
import { SITE_ICONS } from "@/lib/site-icons";
import "../globals.css";

// The recruiting "In numbers" page (linked from the Japanese recruiting LP, /jp/) has its own root layout
// so that it can keep the recruiting site's header and footer (public/jp/) instead of the corporate site's.
// It is served directly from /in-numbers/ — see src/middleware.ts — and takes the language from the same
// "seats-lang" cookie as every other page. Public pages render from the database on request, like the rest
// of the site (worker/index.mjs keeps the result in the edge cache for a short while).
export const dynamic = "force-dynamic";

// viewport-fit=cover keeps the fixed header flush with the notch on iPhones
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export const metadata: Metadata = { icons: SITE_ICONS };

export default async function InNumbersLayout({ children }: LayoutProps<"/in-numbers">) {
  const cookie = (await cookies()).get(LANG_COOKIE)?.value ?? "";
  const lang: Lang = isLang(cookie) ? cookie : "en";
  const { maintenance } = await getPublicSettings();
  return (
    <html lang={lang} data-scroll-behavior="smooth" className={FONT_VARIABLES}>
      <body className="flex min-h-screen flex-col antialiased">
        <JpLpHeader />
        <main className="flex-1">
          {maintenance.enabled ? (
            <div className="container-site flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
              <h1 className="mb-4 text-[24px] font-bold text-primary">{lang === "ja" ? "メンテナンス中" : "Under maintenance"}</h1>
              <p className="max-w-[560px] whitespace-pre-line text-[17px]">{maintenance.message[lang]}</p>
            </div>
          ) : (
            children
          )}
        </main>
        <JpLpFooter />
        <PageTracker />
      </body>
    </html>
  );
}
