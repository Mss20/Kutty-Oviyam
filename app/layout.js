import { Nunito, Fredoka } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
  display: "swap",
});

export const metadata = {
  title: "Kutty Oviyam - Kids Drawing & Learning 🎨",
  description:
    "A child-friendly drawing and learning web application where children can practice tracing, drawing, coloring and quizzes while earning rewards and tracking their progress.",
  keywords: "kids drawing, tracing shapes, children learning, coloring practice, kids art",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${nunito.variable} ${fredoka.variable}`}>
      <body>{children}</body>
    </html>
  );
}
