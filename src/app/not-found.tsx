import { Inter, Poppins } from "next/font/google";
import { headers } from "next/headers";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { NotFoundView } from "@/components/layout/not-found-view";
import { routing } from "@/i18n/routing";
import enMessages from "../../messages/en.json";
import idMessages from "../../messages/id.json";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const instant = false;

function resolveLocale(pathname: string): string {
  const segment = pathname.split("/")[1] ?? "";

  return hasLocale(routing.locales, segment) ? segment : routing.defaultLocale;
}

export default async function RootNotFound() {
  const requestHeaders = await headers();
  const pathname = requestHeaders.get("x-pathname") ?? "/";
  const locale = resolveLocale(pathname);
  const messages = locale === "en" ? enMessages : idMessages;
  const t = messages.NotFound;

  return (
    <html
      lang={locale}
      className={`${inter.variable} ${poppins.variable} h-full antialiased`}
    >
      <body className="flex min-h-svh flex-col bg-background font-sans text-foreground">
        <NextIntlClientProvider
          locale={locale}
          messages={messages}
          formats={{}}
          now={new Date("2024-01-01T00:00:00Z")}
          timeZone="Asia/Makassar"
        >
          <Navbar />
          <main id="main-content" className="flex flex-1 flex-col">
            <NotFoundView
              locale={locale}
              badge={t.badge}
              title={t.title}
              description={t.description}
              home={t.home}
              destinations={t.destinations}
            />
          </main>
          <Footer locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
