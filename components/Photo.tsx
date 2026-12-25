import type { Photo as P } from "../lib/library";
import type { Locale } from "../lib/i18n";

const PHOTO = { en: ["Photo:", ", via"], ur: ["تصویر:", "، بذریعہ"], ar: ["الصورة:", "، عبر"] };

/** Real, licensed photo with its required credit line. */
export function Photo({ photo, priority = false, locale = "en" }: { photo: P; priority?: boolean; locale?: Locale }) {
  return <figure className="heroimg">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} referrerPolicy="no-referrer" />
    <figcaption>
      {PHOTO[locale][0]} {photo.author}, <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">{photo.license}</a>{PHOTO[locale][1]} <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>.
    </figcaption>
  </figure>;
}
