"use client";

import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { findBookingAction } from '@/actions/bookingActions';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Loader2, Search, Users, ArrowUpDown, Package, DollarSign } from 'lucide-react';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from 'react-i18next';

interface BookingResult {
    id: string;
    houseName: string;
    houseImage: string;
    from: string;
    to: string;
    status: string;
    guests: number;
    floor: 'top' | 'down';
    packages: string[];
    price: number;
}

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
            Find My Booking
        </Button>
    )
}

export default function MyBookingPage() {
    const [result, setResult] = useState<{ bookings?: BookingResult[]; error?: string } | null>(null);
    const { t } = useTranslation();

    const handleAction = async (formData: FormData) => {
        const actionResult = await findBookingAction(formData);
        setResult(actionResult);
    };
    
    return (
        <div className="flex flex-col min-h-screen">
            <SiteHeader />
            <main className="flex-1 container mx-auto py-12 px-4 flex items-center justify-center">
                <div className="w-full max-w-4xl space-y-8">
                    <Card className="w-full max-w-md mx-auto shadow-lg">
                        <form action={handleAction}>
                            <CardHeader>
                                <CardTitle className="font-headline text-3xl">{t('MyBookingPage.title')}</CardTitle>
                                <CardDescription>
                                    {t('MyBookingPage.description')}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">{t('MyBookingPage.nameLabel')}</Label>
                                    <Input id="name" name="name" placeholder="John Doe" required />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="phone">{t('MyBookingPage.phoneLabel')}</Label>
                                    <Input id="phone" name="phone" type="tel" placeholder="078..." required />
                                </div>
                            </CardContent>
                            <CardFooter>
                               <SubmitButton />
                            </CardFooter>
                        </form>
                    </Card>

                    {result?.error && (
                        <p className="text-center text-destructive">{result.error}</p>
                    )}
                    
                    {result?.bookings && (
                        <div className="space-y-4">
                             <h2 className="text-2xl font-bold text-center">Your Bookings</h2>
                             {result.bookings.map(booking => (
                                <Card key={booking.id} className="overflow-hidden">
                                    <div className="flex flex-col md:flex-row">
                                        <Image src={booking.houseImage} alt={booking.houseName} width={200} height={200} className="rounded-l-lg object-cover w-full md:w-48 h-48 md:h-auto"/>
                                        <div className="flex-1 p-6">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="font-bold text-2xl">{booking.houseName}</h3>
                                                    <p className="text-sm text-muted-foreground">Check-in: {booking.from} &bull; Check-out: {booking.to}</p>
                                                </div>
                                                <Badge 
                                                    variant={
                                                        booking.status === 'Confirmed' ? 'default' 
                                                        : booking.status === 'Pending' ? 'secondary' 
                                                        : 'destructive'
                                                    }
                                                    className="text-base px-4 py-2 whitespace-nowrap"
                                                >
                                                    {booking.status}
                                                </Badge>
                                            </div>
                                            
                                            <div className="border-t my-4"></div>

                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div className="flex items-center gap-2">
                                                    <Users className="h-4 w-4 text-primary"/>
                                                    <span>{booking.guests} Guest{booking.guests > 1 ? 's' : ''}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <ArrowUpDown className="h-4 w-4 text-primary"/>
                                                    <span className="capitalize">{booking.floor} Floor</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <DollarSign className="h-4 w-4 text-primary"/>
                                                    <span>${booking.price.toFixed(2)} Total Price</span>
                                                </div>
                                                {booking.packages && booking.packages.length > 0 && (
                                                    <div className="flex items-start gap-2 col-span-2">
                                                        <Package className="h-4 w-4 text-primary mt-1"/>
                                                        <div>
                                                            <span>Packages:</span>
                                                            <ul className="list-disc list-inside ml-4">
                                                                {booking.packages.map(pkg => <li key={pkg}>{pkg}</li>)}
                                                            </ul>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                             ))}
                        </div>
                    )}
                </div>
            </main>
            <SiteFooter />
        </div>
    )
}
