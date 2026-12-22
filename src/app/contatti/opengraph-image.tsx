import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "Contatti LIMITLESS: WhatsApp, email, Instagram";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: "Scrivi o chiama. Ti risponde Riccardo.", kicker: "Contatti", image: null, imageWide: false });
}
