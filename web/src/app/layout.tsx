import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ChurnIQ — Understand Churn. Predict Risk. Retain Customers.",
    template: "%s | ChurnIQ",
  },
  description:
    "Enterprise customer churn analytics, machine learning prediction, and SHAP explainability built on the IBM Telco Customer Churn dataset (7,043 records).",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[#f6f8fb] font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
