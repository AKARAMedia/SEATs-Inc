import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Open_Sans, Roboto, Roboto_Slab } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CookieBanner from "@/components/layout/CookieBanner";
import PageTracker from "@/components/layout/PageTracker";
import { isLang } from "@/lib/i18n";
import { getPublicSettings } from "@/lib/settings";
import { SITE_ICONS } from "@/lib/site-icons";
import "../globals.css";

const openSans = Open_Sans({ subsets: ["latin"], variable: "--font-open-sans", display: "swap" });
const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-roboto", display: "swap" });
const robotoSlab = Roboto_Slab({ subsets: ["latin"], weight: ["400"], variable: "--font-roboto-slab", display: "swap" });

// Public pages are rendered from the database on request (Workers Paid plan: no 10 ms CPU limit), so an
// admin edit shows up without a rebuild or redeploy. worker/index.mjs keeps each rendered page in the edge
// cache for a short time (PAGE_TTL) so most visits don't render at all. Applies to every page below this layout.
export const dynamic = "force-dynamic";

// viewport-fit=cover lets the cookie banner's env(safe-area-inset-bottom) padding work on iPhones
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const { seo, maintenance } = await getPublicSettings();
  const description = isLang(lang) ? seo.description[lang] : seo.description.en;
  return {
    metadataBase: new URL(process.env.SITE_URL ?? "https://seats-inc.com"),
    icons: SITE_ICONS,
    title: { default: seo.siteTitle, template: `%s - ${seo.siteTitle}` },
    description,
    openGraph: { siteName: seo.siteTitle, description, ...(seo.shareImage && { images: [seo.shareImage] }) },
    ...(maintenance.enabled && { robots: { index: false, follow: false } }),
  };
}

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { company, social, maintenance } = await getPublicSettings();
  return (
    <html lang={lang} data-scroll-behavior="smooth" className={`${openSans.variable} ${roboto.variable} ${robotoSlab.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <Header lang={lang} socials={social.links} mapUrl={company.mapUrl} />
        <main className="flex-1">
          {maintenance.enabled ? (
            // Maintenance mode (Settings → Maintenance): every public page shows this notice instead
            <div className="container-site flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
              <h1 className="mb-4 text-[24px] font-bold text-primary">{lang === "ja" ? "メンテナンス中" : "Under maintenance"}</h1>
              <p className="max-w-[560px] whitespace-pre-line text-[17px]">{maintenance.message[lang]}</p>
            </div>
          ) : (
            children
          )}
        </main>
        <Footer lang={lang} company={company} />
        <CookieBanner lang={lang} />
        <PageTracker />
      </body>
    </html>
  );
}
