'use client'

import React from "react";
import { usePathname } from "next/navigation";
import { DashboardNav } from "@/components/dashboard-nav";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { UserButton } from "@/components/user-button";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);

  React.useEffect(() => {
    // Close sheet on navigation
    setIsSheetOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      {/* Mobile Header */}
      <header className="sticky top-0 flex h-16 items-center justify-between gap-4 border-b bg-background px-4 sm:px-6 lg:hidden">
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="shrink-0"
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-[300px] sm:w-[320px]">
            <DashboardNav />
          </SheetContent>
        </Sheet>
        
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <Image src="https://i.ibb.co/v4zdyJrh/bland.png" alt="Gift Inn Logo Light" width={40} height={40} className="dark:hidden" />
            <Image src="https://i.ibb.co/nNNK7cq4/older-removebg-preview.png" alt="Gift Inn Logo Dark" width={40} height={40} className="hidden dark:block" />
        </Link>

        <UserButton />
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 p-4 sm:p-6 lg:p-8">
        <div className="flex w-full gap-8 max-w-screen-2xl mx-auto">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-[280px] shrink-0">
            <DashboardNav />
          </aside>
          
          {/* Main Content */}
          <main className="flex-1 bg-card rounded-2xl shadow-lg p-4 sm:p-6 overflow-y-auto animate-fade-in-up">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
