"use client"

import React, { useEffect, useState } from 'react';
import { useUser } from '@/hooks/use-user';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, limit, onSnapshot, orderBy, Timestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Building2, BookCheck, Clock, Users, UserCheck, Home, Calendar, Mail } from 'lucide-react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

// Interfaces for data
interface Booking {
    id: string;
    userId: string;
    houseId: string;
    userName?: string;
    userImage?: string;
    houseName?: string;
    from: Timestamp;
    to: Timestamp;
    status: 'Pending' | 'Confirmed' | 'Cancelled';
    price: number;
}

interface User {
    uid: string;
    displayName: string;
    email: string;
    photoURL?: string;
    createdAt?: Timestamp;
}

interface AdminStats {
    guesthouses: number;
    bookings: number;
    pending: number;
    users: number;
}

// Helper to get initials
const getInitials = (name?: string, email?: string) => {
    if (name) return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    if (email) return email.charAt(0).toUpperCase();
    return 'U';
}

// Admin Dashboard Component
const AdminDashboard = () => {
    const [stats, setStats] = useState<AdminStats>({ guesthouses: 0, bookings: 0, pending: 0, users: 0 });
    const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
    const [recentUsers, setRecentUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllData = async () => {
            setLoading(true);

            // Fetch stats
            const guesthousesPromise = getDocs(collection(db, "houses"));
            const bookingsPromise = getDocs(collection(db, "bookings"));
            const usersPromise = getDocs(collection(db, "users"));

            const [guesthousesSnap, bookingsSnap, usersSnap] = await Promise.all([guesthousesPromise, bookingsPromise, usersPromise]);
            
            const pendingCount = bookingsSnap.docs.filter(doc => doc.data().status === 'Pending').length;
            setStats({
                guesthouses: guesthousesSnap.size,
                bookings: bookingsSnap.size,
                pending: pendingCount,
                users: usersSnap.size,
            });

            // Fetch recent bookings with user and house names
            const bookingsQuery = query(collection(db, "bookings"), orderBy("createdAt", "desc"), limit(5));
            const unsubscribeBookings = onSnapshot(bookingsQuery, async (bookingsSnapshot) => {
                const housesMap = new Map(guesthousesSnap.docs.map(doc => [doc.id, doc.data().name]));
                const usersMap = new Map(usersSnap.docs.map(doc => [doc.id, {
                    displayName: doc.data().displayName,
                    photoURL: doc.data().photoURL
                }]));
                
                const bookings = bookingsSnapshot.docs.map(doc => {
                    const data = doc.data();
                    const user = usersMap.get(data.userId);
                    return {
                        id: doc.id,
                        userName: user?.displayName || "Unknown User",
                        userImage: user?.photoURL,
                        houseName: housesMap.get(data.houseId) || "Unknown Guesthouse",
                        ...data,
                    } as Booking;
                });
                setRecentBookings(bookings);
            });

            // Fetch recent users
            const usersQuery = query(collection(db, "users"), orderBy("createdAt", "desc"), limit(5));
            const unsubscribeUsers = onSnapshot(usersQuery, (usersSnapshot) => {
                const users = usersSnapshot.docs.map(doc => doc.data() as User);
                setRecentUsers(users);
            });
            
            setLoading(false);
            
            return () => {
                unsubscribeBookings();
                unsubscribeUsers();
            };
        };

        fetchAllData();
    }, []);

    if (loading) {
        return <DashboardSkeleton />;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">Admin Dashboard</h1>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatCard icon={Building2} title="Total Guesthouses" value={stats.guesthouses} />
                <StatCard icon={BookCheck} title="Total Bookings" value={stats.bookings} />
                <StatCard icon={Clock} title="Pending Requests" value={stats.pending} />
                <StatCard icon={Users} title="Total Users" value={stats.users} />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Recent Bookings</CardTitle>
                        <CardDescription>The last 5 booking requests.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Guesthouse</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentBookings.map(booking => (
                                    <TableRow key={booking.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={booking.userImage} />
                                                    <AvatarFallback>{getInitials(booking.userName)}</AvatarFallback>
                                                </Avatar>
                                                <span className="font-medium">{booking.userName}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{booking.houseName}</TableCell>
                                        <TableCell>
                                            <Badge variant={
                                                booking.status === 'Confirmed' ? 'default'
                                                : booking.status === 'Pending' ? 'secondary'
                                                : 'destructive'
                                            }>{booking.status}</Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>New Users</CardTitle>
                        <CardDescription>The latest users to join.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {recentUsers.map(user => (
                            <div key={user.uid} className="flex items-center gap-4">
                                <Avatar>
                                    <AvatarImage src={user.photoURL} />
                                    <AvatarFallback>{getInitials(user.displayName, user.email)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold text-sm">{user.displayName}</p>
                                    <p className="text-xs text-muted-foreground">{user.email}</p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

// User Dashboard Component
const UserDashboard = () => {
    const { user, userData } = useUser();
    const [upcomingBooking, setUpcomingBooking] = useState<(Booking & {houseImage?: string; houseId: string}) | null>(null);
    const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        setLoading(true);

        const bookingsRef = collection(db, "bookings");
        const userBookingsQuery = query(bookingsRef, where("userId", "==", user.uid), orderBy("from", "asc"));
        
        const unsubscribe = onSnapshot(userBookingsQuery, async (snapshot) => {
            const housesSnap = await getDocs(collection(db, "houses"));
            const housesMap = new Map(housesSnap.docs.map(doc => [doc.id, doc.data()]));

            const allUserBookings = snapshot.docs.map(doc => {
                const data = doc.data();
                const house = housesMap.get(data.houseId);
                return {
                    id: doc.id,
                    houseId: data.houseId,
                    houseName: house?.name || "Unknown Guesthouse",
                    houseImage: house?.images?.[0],
                    ...data
                } as Booking & { houseImage?: string; houseId: string };
            });

            const now = new Date();
            const upcoming = allUserBookings.find(b => b.to.toDate() >= now && b.status === 'Confirmed') || null;
            setUpcomingBooking(upcoming);

            const pastAndPending = allUserBookings.filter(b => b.id !== upcoming?.id).slice(0, 4);
            setRecentBookings(pastAndPending);
            setLoading(false);
        });
        
        return () => unsubscribe();

    }, [user]);

    if (loading) {
        return <DashboardSkeleton isUser />;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">Welcome back, {userData?.displayName?.split(' ')[0]}!</h1>
            
            {upcomingBooking ? (
                <Card className="bg-primary/10 border-primary">
                    <CardHeader>
                        <CardTitle>Your Next Stay</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col md:flex-row gap-6 items-center">
                        <img src={upcomingBooking.houseImage || 'https://placehold.co/600x400.png'} alt={upcomingBooking.houseName || ''} className="w-full md:w-1/3 h-48 object-cover rounded-lg"/>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-bold">{upcomingBooking.houseName}</h3>
                            <p className="text-muted-foreground flex items-center gap-2"><Calendar className="h-4 w-4" /> Check-in: {format(upcomingBooking.from.toDate(), 'PPP')}</p>
                            <p className="text-muted-foreground flex items-center gap-2"><Calendar className="h-4 w-4" /> Check-out: {format(upcomingBooking.to.toDate(), 'PPP')}</p>
                            <Button asChild className="mt-4">
                                <Link href={`/houses/${upcomingBooking.houseId}`}>View Guesthouse</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Card className="text-center p-8">
                    <h3 className="text-xl font-semibold">No Upcoming Stays</h3>
                    <p className="text-muted-foreground mt-2">Ready for your next adventure?</p>
                    <Button asChild className="mt-4">
                        <Link href="/">Find a Guesthouse</Link>
                    </Button>
                </Card>
            )}

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Booking History</CardTitle>
                        <CardDescription>A summary of your recent bookings.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {recentBookings.length > 0 ? (
                            <ul className="space-y-4">
                                {recentBookings.map(b => (
                                    <li key={b.id} className="flex justify-between items-center">
                                        <div>
                                            <p className="font-semibold">{b.houseName}</p>
                                            <p className="text-sm text-muted-foreground">{format(b.from.toDate(), 'MMM d, yyyy')}</p>
                                        </div>
                                        <Badge variant={b.status === 'Confirmed' ? 'default' : b.status === 'Pending' ? 'secondary' : 'destructive'}>
                                            {b.status}
                                        </Badge>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                           <p className="text-center text-muted-foreground py-4">No past bookings found.</p>
                        )}
                        <Button variant="outline" className="w-full mt-6" asChild>
                            <Link href="/dashboard/bookings">View All Bookings</Link>
                        </Button>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>Manage your account and stays.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4">
                       <Link href="/" className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                           <Home className="h-8 w-8 text-primary mb-2" />
                           <span className="font-semibold text-sm">Find a Stay</span>
                       </Link>
                       <Link href="/dashboard/bookings" className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                           <BookCheck className="h-8 w-8 text-primary mb-2" />
                           <span className="font-semibold text-sm">My Bookings</span>
                       </Link>
                        <Link href="/dashboard/profile" className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                           <UserCheck className="h-8 w-8 text-primary mb-2" />
                           <span className="font-semibold text-sm">My Profile</span>
                       </Link>
                       <Link href="/contact" className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                           <Mail className="h-8 w-8 text-primary mb-2" />
                           <span className="font-semibold text-sm">Contact Us</span>
                       </Link>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

// Main Page Component
export default function DashboardPage() {
  const { userData, loading } = useUser();
  const router = useRouter();

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!userData) {
      router.push('/login');
      return <DashboardSkeleton />;
  }

  return userData.role === 'admin' ? <AdminDashboard /> : <UserDashboard />;
}

// Skeleton and StatCard components
const DashboardSkeleton = ({ isUser = false }: { isUser?: boolean }) => (
    <div className="space-y-6">
        <Skeleton className="h-10 w-1/2" />
        {isUser ? (
            <>
                <Skeleton className="h-48 w-full" />
                <div className="grid gap-6 md:grid-cols-2">
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </>
        ) : (
            <>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                </div>
                <div className="grid gap-6 lg:grid-cols-3">
                    <Skeleton className="lg:col-span-2 h-80 w-full" />
                    <Skeleton className="h-80 w-full" />
                </div>
            </>
        )}
    </div>
);

const StatCard = ({ icon: Icon, title, value }: { icon: React.ElementType, title: string, value: number | string }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
        </CardContent>
    </Card>
);
