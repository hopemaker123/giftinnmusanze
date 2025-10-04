
"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { 
  LayoutDashboard, 
  BookCheck,
  Wallet,
  Bell,
  Settings,
  HelpCircle,
  LogOut,
  Building2,
  User,
  LineChart,
  Mail,
  Home,
  LayoutGrid
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useUser } from "@/hooks/use-user"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { signOut } from "firebase/auth"
import { auth, db } from "@/lib/firebase"
import { Badge } from "./ui/badge"
import { useEffect, useState } from "react"
import { collection, onSnapshot, query, where } from "firebase/firestore"

export function DashboardNav() {
  const pathname = usePathname()
  const { user, userData, loading } = useUser()
  const router = useRouter();

  const [pendingBookingsCount, setPendingBookingsCount] = useState(0);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);

  useEffect(() => {
    if (!userData) return;

    let bookingsQuery;
    if (userData.role === 'admin') {
      bookingsQuery = query(collection(db, "bookings"), where("status", "==", "Pending"));
    } else {
      bookingsQuery = query(collection(db, "bookings"), where("userId", "==", userData.uid), where("status", "==", "Pending"));
    }
    const unsubscribeBookings = onSnapshot(bookingsQuery, (snapshot) => {
      setPendingBookingsCount(snapshot.size);
    });
    
    let unsubscribeMessages = () => {};
    if (userData.role === 'admin') {
      const messagesQuery = query(collection(db, "contacts"), where("read", "==", false));
      unsubscribeMessages = onSnapshot(messagesQuery, (snapshot) => {
        setUnreadMessagesCount(snapshot.size);
      });
    }

    return () => {
      unsubscribeBookings();
      unsubscribeMessages();
    };
  }, [userData]);


  const handleLogout = async () => {
      try {
          await signOut(auth);
          router.push('/');
      } catch (error) {
          console.error("Logout failed", error);
      }
  };

  const getInitials = () => {
    if (userData?.displayName) {
        return userData.displayName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }
    if (user?.email) {
        return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  }

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/bookings", label: "Bookings", icon: BookCheck, badge: pendingBookingsCount },
    { href: "/dashboard/wallet", label: "My Wallet", icon: Wallet },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ]

  const managementItems = [
     { href: "/dashboard/houses", label: "Guesthouses", icon: Building2 },
     { href: "/dashboard/categories", label: "Categories", icon: LayoutGrid },
     { href: "/dashboard/users", label: "Users", icon: User },
     { href: "/dashboard/messages", label: "Messages", icon: Mail, badge: unreadMessagesCount },
     { href: "/dashboard/statistics", label: "Statistics", icon: LineChart },
     { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
     { href: "/dashboard/settings", label: "Settings", icon: Settings },
  ]
  
  if (loading) {
      return (
          <div className="bg-card rounded-2xl p-6 h-full flex flex-col justify-between">
              <div>
                <div className="flex flex-col items-center text-center gap-2 mb-8">
                  <Skeleton className="h-24 w-24 rounded-full" />
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="grid items-start gap-2">
                    {Array.from({length: 7}).map((_, i) => (
                        <Skeleton key={i} className="h-10 w-full" />
                    ))}
                </div>
              </div>
              <div className="space-y-2 mt-auto pt-4 border-t">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
              </div>
          </div>
      )
  }

  return (
    <div className="bg-card rounded-2xl p-4 h-full flex flex-col shadow-lg">
        <div className="flex flex-col items-center text-center mb-8">
            <Avatar className="h-24 w-24 mb-4 border-4 border-primary/20">
                <AvatarImage src={userData?.photoURL || 'https://placehold.co/100x100.png'} alt={userData?.displayName || "User"} data-ai-hint="profile picture" />
                <AvatarFallback className="text-3xl">{getInitials()}</AvatarFallback>
            </Avatar>
            <h3 className="font-bold text-xl">{userData?.displayName || 'Indica Watson'}</h3>
            <p className="text-sm text-muted-foreground">Traveler Enthusiast</p>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto">
             <Button variant="ghost" className="w-full justify-start h-12 text-base" asChild>
                <Link href="/">
                    <Home className="mr-3 h-5 w-5" />
                    Home
                </Link>
            </Button>
            
            {navItems.map((item) => (
                <Link key={item.label} href={item.href}>
                    <Button 
                        variant={pathname === item.href ? "default" : "ghost"} 
                        className="w-full justify-start h-12 text-base"
                    >
                        <div className="flex justify-between w-full items-center">
                            <div className="flex items-center">
                                <item.icon className="mr-3 h-5 w-5" />
                                {item.label}
                            </div>
                            {item.badge && item.badge > 0 && (
                                <Badge className="bg-orange-400 text-white hover:bg-orange-500">{item.badge}</Badge>
                            )}
                        </div>
                        {pathname === item.href && (
                            <div className="absolute right-0 h-6 w-1 bg-primary rounded-l-full" />
                        )}
                    </Button>
                </Link>
            ))}

            {userData?.role === 'admin' && (
              <>
                <p className="text-xs font-semibold text-muted-foreground px-4 pt-4 pb-2">Management</p>
                {managementItems.map((item) => (
                    <Link key={item.label} href={item.href}>
                        <Button 
                            variant={pathname.startsWith(item.href) ? "default" : "ghost"} 
                            className="w-full justify-start h-12 text-base"
                        >
                            <div className="flex justify-between w-full items-center">
                                <div className="flex items-center">
                                    <item.icon className="mr-3 h-5 w-5" />
                                    {item.label}
                                </div>
                                {item.badge && item.badge > 0 && (
                                    <Badge className="bg-orange-400 text-white hover:bg-orange-500">{item.badge}</Badge>
                                )}
                            </div>
                            {pathname.startsWith(item.href) && (
                                <div className="absolute right-0 h-6 w-1 bg-primary rounded-l-full" />
                            )}
                        </Button>
                    </Link>
                ))}
              </>
            )}
        </div>

        <div className="mt-auto pt-4 border-t space-y-1">
            <Button variant="ghost" className="w-full justify-start h-12 text-base">
                <HelpCircle className="mr-3 h-5 w-5" /> Help & Support
            </Button>
            <Button variant="ghost" className="w-full justify-start h-12 text-base text-red-500 hover:text-red-500 hover:bg-red-500/10" onClick={handleLogout}>
                <LogOut className="mr-3 h-5 w-5" /> Log Out
            </Button>
        </div>
    </div>
  )
}
