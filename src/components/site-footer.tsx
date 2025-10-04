"use client"

import Link from "next/link";
import { Facebook, Twitter, Instagram } from "lucide-react";
import Image from "next/image";
import { useTranslation } from "react-i18next";

export function SiteFooter() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-muted/40 border-t">
      <div className="container mx-auto py-12 px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center space-x-2">
              <Image src="https://i.ibb.co/v4zdyJrh/bland.png" alt="Gift Inn Logo Light" width={90} height={90} className="dark:hidden" />
              <Image src="https://i.ibb.co/nNNK7cq4/older-removebg-preview.png" alt="Gift Inn Logo Dark" width={90} height={90} className="hidden dark:block" />
              <span className="font-bold font-headline text-xl">
                Gift Inn
              </span>
            </Link>
            <p className="text-muted-foreground text-sm">
              {t('SiteFooter.description')}
            </p>
          </div>
          <div className="md:col-span-1">
            <h4 className="font-semibold text-foreground mb-4">{t('SiteFooter.quickLinks')}</h4>
            <ul className="space-y-2">
              <li><Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('SiteHeader.home')}</Link></li>
              <li><Link href="/dashboard/houses" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('SiteHeader.findAHome')}</Link></li>
              <li><Link href="/dashboard/bookings" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('SiteHeader.myBookings')}</Link></li>
              <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('SiteHeader.contact')}</Link></li>
            </ul>
          </div>
          <div className="md:col-span-1">
             <h4 className="font-semibold text-foreground mb-4">{t('SiteFooter.legal')}</h4>
            <ul className="space-y-2">
              <li><Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('SiteFooter.privacyPolicy')}</Link></li>
              <li><Link href="/terms" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('SiteFooter.termsOfService')}</Link></li>
            </ul>
          </div>
          <div className="md:col-span-1">
            <h4 className="font-semibold text-foreground mb-4">{t('SiteFooter.connectWithUs')}</h4>
            <div className="flex space-x-2 mt-4">
              <Link href="https://www.facebook.com/profile.php?id=61577784194476" aria-label="Facebook" className="p-2 rounded-full hover:bg-accent text-muted-foreground hover:text-primary transition-colors">
                <Facebook className="h-5 w-5" />
              </Link>
              <Link href="#" aria-label="Twitter" className="p-2 rounded-full hover:bg-accent text-muted-foreground hover:text-primary transition-colors">
                <Twitter className="h-5 w-5" />
              </Link>
              <Link href="#" aria-label="Instagram" className="p-2 rounded-full hover:bg-accent text-muted-foreground hover:text-primary transition-colors">
                <Instagram className="h-5 w-5" />
              </Link>
              <Link href="https://www.tiktok.com/@blessedhouse9" aria-label="TikTok" className="p-2 rounded-full hover:bg-accent text-muted-foreground hover:text-primary transition-colors">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 448 512"
                  className="h-5 w-5"
                  fill="currentColor"
                >
                  <path d="M448 209.91a210.06 210.06 0 0 1-122.77-39.25V349.38A162.55 162.55 0 1 1 185 188.31V278.2a74.62 74.62 0 1 0 52.23 71.18V0l88 0a121.18 121.18 0 0 0 1.86 22.17h0A122.18 122.18 0 0 0 381 102.39a121.43 121.43 0 0 0 67 20.14Z" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t pt-6 text-center text-sm text-muted-foreground">
          <p>{t('SiteFooter.copyright', { year: currentYear })}</p>
        </div>
      </div>
    </footer>
  );
}
