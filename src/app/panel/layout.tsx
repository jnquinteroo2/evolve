import type { Metadata } from "next";
import "./panel.css";

export const metadata: Metadata = {
  title: { absolute: "Panel | Evolve" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function LayoutPanel({ children }: LayoutProps<"/panel">) {
  return <div className="panel-raiz">{children}</div>;
}
