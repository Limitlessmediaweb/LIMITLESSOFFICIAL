import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "LIMITLESS: spot, siti e gestionali per chi ha un'attività tra Pavia, Lodi, Piacenza e Milano";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: "Il tuo lavoro è buono. Facciamo che ti trovino.", kicker: "Spot, siti e gestionali", image: "/media/siti/osteria-del-borgo-hero.jpg", imageWide: true });
}
