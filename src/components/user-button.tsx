"use client";

import { useUser } from "@/hooks/use-user";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from 'next/link';
import { LogOut, User as UserIcon, Settings } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { useTranslation } from "react-i18next";

export function UserButton() {
    const { user, userData } = useUser();
    const router = useRouter();
    const { t } = useTranslation();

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
    
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full">
                <Avatar>
                  <AvatarImage src={userData?.photoURL || ''} alt={userData?.displayName || "User avatar"} />
                  <AvatarFallback>{getInitials()}</AvatarFallback>
                </Avatar>
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                {userData?.displayName ? (
                    <div className="font-normal">
                        <p className="font-semibold">{userData.displayName}</p>
                        <p className="text-xs text-muted-foreground">{userData.email}</p>
                    </div>
                ) : t('UserButton.myAccount')}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                 <Link href="/dashboard/profile" className="flex items-center">
                    <UserIcon className="mr-2 h-4 w-4" />
                    {t('UserButton.profile')}
                </Link>
              </DropdownMenuItem>
              {userData?.role === 'admin' && (
                <DropdownMenuItem asChild>
                    <Link href="/dashboard/settings" className="flex items-center">
                        <Settings className="mr-2 h-4 w-4" />
                        {t('UserButton.adminSettings')}
                    </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleLogout} className="cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" />
                {t('UserButton.logout')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
    )
}
