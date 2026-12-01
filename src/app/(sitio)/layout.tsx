import { preconnect } from "react-dom";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { BarraAccion } from "@/components/site/BarraAccion";
import { jsonLdAgencia, jsonLdSeguro } from "@/lib/seo";

export default function LayoutSitio({ children }: LayoutProps<"/">) {
  preconnect("https://res.cloudinary.com");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(jsonLdAgencia()) }} />
      <Header />
      <main id="contenido">{children}</main>
      <Footer />
      <BarraAccion />
    </>
  );
}
