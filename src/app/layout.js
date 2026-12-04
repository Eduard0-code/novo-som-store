import "./globals.css";

export const metadata = {
  title: "Novo Som Store | Instrumentos e equipamentos musicais",
  description: "Instrumentos e equipamentos musicais no Barreiro, em Belo Horizonte. Conheça a Novo Som Store e fale com a gente.",
};

export default function RootLayout({ children }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}