"use client"

import {
  Card,
  CardContent,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useUser } from "@/hooks/use-user"
import { useEffect, useState } from "react"
import { collection, query, where, getDocs, orderBy, onSnapshot, doc, updateDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, UserCheck, Users, ArrowUpDown, Package, DollarSign, Mail as MailIcon, Phone as PhoneIcon, User as UserIcon, Calendar as CalendarIcon, Hash } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useTranslation } from "react-i18next"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface Booking {
    id: string;
    userName: string;
    phoneNumber?: string;
    userEmail?: string;
    houseName: string;
    from: string;
    to: string;
    status: string;
    userId?: string;
    isRegisteredUser?: boolean;
    guests: number;
    floor: 'top' | 'down';
    packages: string[];
    price: number;
}

export default function BookingsPage() {
    const { userData, loading: userLoading } = useUser();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
    const { toast } = useToast();
    const { t } = useTranslation();

    const handleUpdateStatus = async (bookingId: string, status: 'Confirmed' | 'Cancelled') => {
        const bookingRef = doc(db, "bookings", bookingId);
        try {
            await updateDoc(bookingRef, { status });
            toast({
                title: "Booking Updated",
                description: `The booking has been successfully ${status.toLowerCase()}.`,
            });
        } catch (error) {
            console.error("Error updating booking status:", error);
            toast({
                title: "Update Failed",
                description: "Could not update the booking status.",
                variant: "destructive",
            });
        }
    };

    useEffect(() => {
        if (userLoading) {
            setLoading(true);
            return;
        }
        if (!userData) {
            setLoading(false);
            return;
        }

        let bookingsQuery;
        if (userData.role === 'admin') {
            bookingsQuery = query(collection(db, "bookings"), orderBy("createdAt", "desc"));
        } else {
            // Non-admins use the public "My Booking" page
            setBookings([]);
            setLoading(false);
            return;
        }

        const unsubscribe = onSnapshot(bookingsQuery, async (bookingsSnap) => {
            const housesSnap = await getDocs(collection(db, "houses"));
            const housesMap = new Map(housesSnap.docs.map(doc => [doc.id, doc.data().name]));
            
            const usersSnap = await getDocs(collection(db, "users"));
            const usersMap = new Map(usersSnap.docs.map(doc => [doc.id, doc.data()]));

            const enrichedBookings = bookingsSnap.docs.map(doc => {
                const data = doc.data();
                const fromDate = data.from && typeof data.from.toDate === 'function' ? data.from.toDate().toLocaleDateString() : "N/A";
                const toDate = data.to && typeof data.to.toDate === 'function' ? data.to.toDate().toLocaleDateString() : "N/A";

                return {
                    id: doc.id,
                    userName: data.userName || "Unknown User",
                    phoneNumber: data.phoneNumber || "N/A",
                    userEmail: data.userEmail || "N/A",
                    houseName: housesMap.get(data.houseId) || "Unknown Guesthouse",
                    from: fromDate,
                    to: toDate,
                    status: data.status,
                    userId: data.userId,
                    isRegisteredUser: data.userId && usersMap.has(data.userId),
                    guests: data.guests || 0,
                    floor: data.floor,
                    packages: data.packages || [],
                    price: data.price || 0,
                };
            });
            
            setBookings(enrichedBookings as Booking[]);
            setLoading(false);

        }, (error) => {
            console.error("Error fetching bookings:", error);
            setLoading(false);
        });
        
        return () => unsubscribe();
    }, [userLoading, userData]);

  return (
    <>
    <div className="flex flex-col gap-4">
        <div>
            <h1 className="text-lg font-semibold md:text-2xl font-headline">
                {userData?.role === 'admin' ? t('BookingsPage.adminTitle') : t('BookingsPage.userTitle')}
            </h1>
            <p className="text-muted-foreground">
                {userData?.role === 'admin' ? t('BookingsPage.adminDescription') : t('BookingsPage.userDescription')}
            </p>
        </div>
        <Card>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Guest</TableHead>
                            <TableHead className="hidden sm:table-cell">Phone</TableHead>
                            <TableHead>Guesthouse</TableHead>
                            <TableHead className="hidden md:table-cell">Check-in</TableHead>
                            <TableHead className="hidden md:table-cell">Check-out</TableHead>
                            <TableHead>Status</TableHead>
                            {userData?.role === 'admin' && <TableHead className="text-right">Actions</TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                             Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                                    <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-[100px]" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-[80px]" /></TableCell>
                                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-[80px]" /></TableCell>
                                    <TableCell><Skeleton className="h-6 w-[90px] rounded-full" /></TableCell>
                                    {userData?.role === 'admin' && <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>}
                                </TableRow>
                            ))
                        ) : bookings.length > 0 ? (
                             bookings.map(booking => (
                                <TableRow key={booking.id}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2">
                                            <span>{booking.userName}</span>
                                            {booking.isRegisteredUser && (
                                                <TooltipProvider>
                                                    <Tooltip>
                                                        <TooltipTrigger>
                                                            <UserCheck className="h-4 w-4 text-primary" />
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>This booking was made by a registered user.</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell">{booking.phoneNumber}</TableCell>
                                    <TableCell>{booking.houseName}</TableCell>
                                    <TableCell className="hidden md:table-cell">{booking.from}</TableCell>
                                    <TableCell className="hidden md:table-cell">{booking.to}</TableCell>
                                    <TableCell>
                                        <Badge 
                                            variant={
                                                booking.status === 'Confirmed' ? 'default' 
                                                : booking.status === 'Pending' ? 'secondary' 
                                                : 'destructive'
                                            }
                                            className={
                                                booking.status === 'Confirmed' ? 'bg-green-500/20 text-green-700 hover:bg-green-500/30' 
                                                : booking.status === 'Cancelled' ? 'bg-red-500/20 text-red-700 hover:bg-red-500/30'
                                                : ''
                                            }
                                        >
                                            {booking.status}
                                        </Badge>
                                    </TableCell>
                                    {userData?.role === 'admin' && (
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                        <span className="sr-only">Actions</span>
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onSelect={() => setSelectedBooking(booking)}>
                                                        View Details
                                                    </DropdownMenuItem>
                                                    {(booking.status === 'Pending' || booking.status === 'Confirmed') && <DropdownMenuSeparator />}
                                                    {booking.status === 'Pending' && (
                                                        <DropdownMenuItem onSelect={() => handleUpdateStatus(booking.id, 'Confirmed')}>
                                                            Confirm
                                                        </DropdownMenuItem>
                                                    )}
                                                    {booking.status !== 'Cancelled' && (
                                                        <DropdownMenuItem onSelect={() => handleUpdateStatus(booking.id, 'Cancelled')} className="text-red-600 focus:text-red-600">
                                                            Cancel
                                                        </DropdownMenuItem>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={userData?.role === 'admin' ? 7 : 5} className="text-center h-24">
                                    No bookings found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>

    <Dialog open={!!selectedBooking} onOpenChange={(isOpen) => !isOpen && setSelectedBooking(null)}>
        <DialogContent className="sm:max-w-lg">
            {selectedBooking && (
                <>
                <DialogHeader>
                    <DialogTitle>Booking Details</DialogTitle>
                    <DialogDescription>
                        Full details for the booking by {selectedBooking.userName}.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <h4 className="font-semibold">Guest Information</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="flex items-center gap-2"><UserIcon className="h-4 w-4 text-primary" /> <span>{selectedBooking.userName}</span></div>
                            <div className="flex items-center gap-2"><PhoneIcon className="h-4 w-4 text-primary" /> <span>{selectedBooking.phoneNumber}</span></div>
                            <div className="flex items-center gap-2 col-span-2"><MailIcon className="h-4 w-4 text-primary" /> <span>{selectedBooking.userEmail || 'Not provided'}</span></div>
                        </div>
                    </div>
                     <div className="border-t"></div>
                    <div className="space-y-2">
                        <h4 className="font-semibold">Stay Details</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="col-span-2">
                                <p className="text-muted-foreground">Guesthouse</p>
                                <p>{selectedBooking.houseName}</p>
                            </div>
                            <div className="flex items-center gap-2"><CalendarIcon className="h-4 w-4 text-primary" /> <span>{selectedBooking.from} to {selectedBooking.to}</span></div>
                            <div className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> <span>{selectedBooking.guests} Guest(s)</span></div>
                            <div className="flex items-center gap-2"><ArrowUpDown className="h-4 w-4 text-primary" /> <span className="capitalize">{selectedBooking.floor} Floor</span></div>
                        </div>
                    </div>
                     <div className="border-t"></div>
                    <div className="space-y-2">
                        <h4 className="font-semibold">Financials</h4>
                         <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="flex items-center gap-2"><DollarSign className="h-4 w-4 text-primary" /> <span>${selectedBooking.price.toFixed(2)} Total</span></div>
                            {selectedBooking.packages && selectedBooking.packages.length > 0 && (
                                <div className="flex items-start gap-2 col-span-2">
                                    <Package className="h-4 w-4 text-primary mt-0.5"/>
                                    <div>
                                        <span>Packages:</span>
                                        <ul className="list-disc list-inside ml-4">
                                            {selectedBooking.packages.map(pkg => <li key={pkg}>{pkg}</li>)}
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="border-t"></div>
                    <div className="flex items-center gap-2 text-sm">
                        <Hash className="h-4 w-4 text-primary" />
                        <span className="font-mono text-xs">{selectedBooking.id}</span>
                    </div>
                </div>
                </>
            )}
        </DialogContent>
    </Dialog>
    </>
  )
}
