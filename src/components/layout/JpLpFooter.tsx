/* eslint-disable @next/next/no-html-link-for-pages -- the /jp/ recruiting site is a static mirror served
   outside the Next.js router (public/jp, see src/middleware.ts), so next/link would 404; a real page load
   is exactly what this link needs. */
import Image from "next/image";

// Footer of the Japanese recruiting site (public/jp/index.html): logo on light blue, then a colour band.
export default function JpLpFooter() {
  return (
    <footer className="bg-[#7cbde4] pt-10">
      <div className="mx-auto w-full max-w-[1200px] px-6">
        <a href="/jp/" className="inline-block pb-9">
          <Image
            src="/jp/image/logo-footer.png"
            alt="S.E.A.T.S Inc. - South East Asia Trading and Service"
            width={225}
            height={50}
            className="h-12 w-auto"
          />
        </a>
      </div>
      <div className="h-[14px] bg-[#5da5d6]" />
    </footer>
  );
}
