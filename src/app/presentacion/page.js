import PresentacionDeck from "@/components/presentacion/PresentacionDeck";

export const metadata = {
  title: "Presentación | ReportARG",
  description: "Presentación interna del proyecto ReportARG.",
  robots: { index: false, follow: false },
};

// Página interna: el middleware la restringe a administradores y no se enlaza desde la navegación.
export default function PresentacionPage() {
  return <PresentacionDeck />;
}
