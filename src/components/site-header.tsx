"use client"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useUser } from "@/hooks/use-user"
import Image from "next/image"
import { ThemeToggle } from "./theme-toggle"
import { LanguageSwitcher } from "./language-switcher"
import { useTranslation } from "react-i18next"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu, Home, Mail, LogIn, UserPlus, Bell, BellOff, LayoutDashboard, Search, BookCheck } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import React, { useState, useEffect } from "react"
import { db } from "@/lib/firebase"
import { collection, query, orderBy, limit, onSnapshot, where, Timestamp } from "firebase/firestore"
import { formatDistanceToNow } from 'date-fns'
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useRouter } from "next/navigation"

interface Notification {
  id: string;
  title: string;
  message: string;
  createdAt: { toDate: () => Date };
  type?: 'booking_request' | 'broadcast';
  target?: 'admin' | 'all';
  relatedId?: string;
}

export function SiteHeader() {
  const { user, userData } = useUser();
  const { t } = useTranslation();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [hasUnread, setHasUnread] = useState(false);

  useEffect(() => {
    setLoadingNotifications(true);
    if (!user || !userData) {
      setNotifications([]);
      setLoadingNotifications(false);
      return;
    }

    let notificationsQuery;
    if (userData.role === 'admin') {
      // Admins see broadcast messages and system notifications like new bookings
      notificationsQuery = query(
        collection(db, 'notifications'), 
        where('target', 'in', ['admin', 'all']),
        orderBy('createdAt', 'desc'), 
        limit(10)
      );
    } else {
      // Regular users only see broadcast messages
      notificationsQuery = query(
        collection(db, 'notifications'), 
        where('target', '==', 'all'),
        orderBy('createdAt', 'desc'), 
        limit(5)
      );
    }
    
    const unsubscribe = onSnapshot(notificationsQuery, (snapshot) => {
      const notifs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification));
      setNotifications(notifs);
      
      if (notifs.length > 0 && notifs[0].createdAt) {
        const latestTimestamp = notifs[0].createdAt.toDate().getTime();
        const lastSeenTimestamp = localStorage.getItem('lastSeenNotificationTimestamp');

        if (!lastSeenTimestamp || latestTimestamp > Number(lastSeenTimestamp)) {
          setHasUnread(true);
        } else {
          setHasUnread(false);
        }
      } else {
        setHasUnread(false);
      }

      setLoadingNotifications(false);
    }, (error) => {
        console.error("Error fetching notifications:", error);
        setLoadingNotifications(false);
    });

    return () => unsubscribe();
  }, [user, userData]);

  const handlePopoverOpenChange = (open: boolean) => {
    if (open) {
      setHasUnread(false);
      if (notifications.length > 0 && notifications[0].createdAt) {
        const latestTimestamp = notifications[0].createdAt.toDate().getTime();
        localStorage.setItem('lastSeenNotificationTimestamp', String(latestTimestamp));
      }
    }
  };

  const handleNotificationClick = (notif: Notification) => {
    if (notif.type === 'booking_request' && userData?.role === 'admin') {
      router.push('/dashboard/bookings');
    } else {
      router.push('/dashboard/notifications');
    }
  }

  const renderMessageWithLinks = (text: string) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    
    return text.split(urlRegex).map((part, i) => {
      if (part.match(urlRegex)) {
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline hover:text-primary/80"
            onClick={(e) => e.stopPropagation()}
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  const navLinks = [
    { href: "/", label: t('SiteHeader.home'), icon: Home },
    { href: "/contact", label: t('SiteHeader.contact'), icon: Mail },
  ];

  const notificationsEnabled = userData?.notificationsEnabled !== false;

  return (
    <header className="bg-background/95 backdrop-blur-sm sticky top-0 z-50 w-full border-b">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Image src="https://i.ibb.co/v4zdyJrh/bland.png" alt="Gift Inn Logo Light" width={90} height={90} className="dark:hidden" />
          <Image src="https://i.ibb.co/nNNK7cq4/older-removebg-preview.png" alt="Gift Inn Logo Dark" width={90} height={90} className="hidden dark:block" />
          <span className="font-bold font-headline inline-block text-lg">
            Gift Inn
          </span>
        </Link>
        <nav className="flex-1 items-center space-x-6 text-sm font-medium hidden md:flex">
          {navLinks.map(link => (
            <Link key={link.label} href={link.href} className="transition-colors hover:text-primary">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-2">
            <div className="hidden md:flex items-center space-x-2">
                {user ? (
                    <>
                        <Popover onOpenChange={handlePopoverOpenChange}>
                            <PopoverTrigger asChild>
                                <Button variant="outline" size="icon" className="relative">
                                    {notificationsEnabled ? (
                                        <Bell className="h-[1.2rem] w-[1.2rem]" />
                                    ) : (
                                        <BellOff className="h-[1.2rem] w-[1.2rem] text-muted-foreground" />
                                    )}
                                    {notificationsEnabled && hasUnread && <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary animate-pulse" />}
                                    <span className="sr-only">Open notifications</span>
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent align="end" className="w-[350px] p-0">
                                <div className="p-2 pt-4">
                                    <h4 className="font-medium text-sm px-2">Notifications</h4>
                                </div>
                                <Separator />
                                <div className="p-2 max-h-80 overflow-y-auto">
                                    {loadingNotifications ? (
                                        <div className="space-y-4 p-2">
                                            {[...Array(2)].map((_, i) => (
                                                <div key={i} className="flex items-start space-x-4">
                                                    <Skeleton className="h-8 w-8 rounded-full mt-1" />
                                                    <div className="space-y-2">
                                                        <Skeleton className="h-4 w-[200px]" />
                                                        <Skeleton className="h-3 w-[150px]" />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : notifications.length > 0 ? (
                                        <div className="space-y-1">
                                            {notifications.map(notif => (
                                                notif.createdAt && (
                                                    <div 
                                                        key={notif.id} 
                                                        onClick={() => handleNotificationClick(notif)}
                                                        className="block rounded-lg hover:bg-accent p-2 cursor-pointer"
                                                    >
                                                        <div className="flex items-start gap-3">
                                                            <div className="bg-primary/10 p-2 rounded-full mt-1">
                                                                {notif.type === 'booking_request' ? <BookCheck className="h-4 w-4 text-primary" /> : <Bell className="h-4 w-4 text-primary" />}
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-semibold">{notif.title}</p>
                                                                <p className="text-xs text-muted-foreground line-clamp-2 whitespace-pre-wrap">{renderMessageWithLinks(notif.message)}</p>
                                                                <p className="text-xs text-muted-foreground mt-1">
                                                                    {formatDistanceToNow(notif.createdAt.toDate(), { addSuffix: true })}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-center text-sm text-muted-foreground py-8">You're all caught up!</p>
                                    )}
                                </div>
                                <Separator />
                                <div className="p-1">
                                    <Button variant="ghost" size="sm" className="w-full" asChild>
                                        <Link href="/dashboard/notifications">View all notifications</Link>
                                    </Button>
                                </div>
                            </PopoverContent>
                        </Popover>
                        <Button asChild>
                            <Link href="/dashboard">{t('SiteHeader.dashboard')}</Link>
                        </Button>
                    </>
                ) : (
                    <>
                         <Button variant="outline" asChild>
                            <Link href="/my-booking">{t('SiteHeader.findMyBooking')}</Link>
                        </Button>
                        <Button variant="ghost" asChild>
                            <Link href="/login">{t('SiteHeader.login')}</Link>
                        </Button>
                    </>
                )}
            </div>
            <LanguageSwitcher />
            <ThemeToggle />
            <div className="md:hidden">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="outline" size="icon">
                            <Menu className="h-5 w-5" />
                            <span className="sr-only">Open menu</span>
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left">
                        <Link href="/" className="flex items-center space-x-2 mb-6">
                            <Image src="https://i.ibb.co/v4zdyJrh/bland.png" alt="Gift Inn Logo Light" width={90} height={90} className="dark:hidden" />
                            <Image src="https://i.ibb.co/nNNK7cq4/older-removebg-preview.png" alt="Gift Inn Logo Dark" width={90} height={90} className="hidden dark:block" />
                             <span className="font-bold font-headline text-lg">
                                Gift Inn
                            </span>
                        </Link>
                        <nav className="grid gap-2">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.label}
                                    href={link.href}
                                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                                >
                                    <link.icon className="h-4 w-4" />
                                    {link.label}
                                </Link>
                            ))}
                              <Link
                                href={'/my-booking'}
                                className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                               >
                                <Search className="h-4 w-4" />
                                {t('SiteHeader.findMyBooking')}
                            </Link>
                        </nav>
                        <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2">
                             {user ? (
                                <>
                                  <Button asChild className="w-full">
                                      <Link href="/dashboard" className="flex items-center gap-2">
                                          <LayoutDashboard className="h-4 w-4"/> {t('SiteHeader.dashboard')}
                                      </Link>
                                  </Button>
                                </>
                            ) : (
                                <>
                                    <Button asChild className="w-full">
                                        <Link href="/login" className="flex items-center gap-2">
                                            <LogIn className="h-4 w-4"/> {t('SiteHeader.login')}
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </div>
      </div>
    </header>
  )
}
