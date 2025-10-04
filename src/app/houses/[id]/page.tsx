"use client"

import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Bath, BedDouble, Calendar, MapPin, Users, Check, ExternalLink, Loader2, PartyPopper, Phone, ArrowUpDown } from "lucide-react";
import Image from "next/image";
import { db } from "@/lib/firebase";
import { doc, getDoc, collection, addDoc, serverTimestamp, Timestamp, query, where, getDocs, limit } from "firebase/firestore";
import { notFound, useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
import { format, differenceInDays, startOfDay, isSameDay, addDays } from "date-fns";
import type { DateRange } from "react-day-picker";
import { useUser } from "@/hooks/use-user";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { SiteFooter } from "@/components/site-footer";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { saveBookingAction } from "@/actions/bookingActions";

const RWF_EXCHANGE_RATE = 1300;

interface House {
    id: string;
    name: string;
    description: string;
    locationName: string;
    locationUrl: string;
    priceTopFloor: number;
    priceDownFloor: number;
    images: string[];
    bedrooms: number;
    bathrooms: number;
    guests: number;
    amenities?: string[];
    packages?: string[];
    hint: string;
    category: string;
}

interface Category {
    id: string;
    name: string;
    description: string;
    images: string[];
}

interface PaymentMethods {
    momo?: { name: string; number: string; };
    bank?: { name: string; account: string; };
}

export default function HouseDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { user, userData } = useUser();
  const { toast } = useToast();
  const { id } = params;

  const [house, setHouse] = React.useState<House | null>(null);
  const [category, setCategory] = React.useState<Category | null>(null);
  const [paymentMethods, setPaymentMethods] = React.useState<PaymentMethods | null>(null);
  const [loading, setLoading] = React.useState(true);
  
  const [isImageModalOpen, setIsImageModalOpen] = React.useState(false);
  
  // Booking form state
  const [date, setDate] = React.useState<DateRange | undefined>();
  const [guests, setGuests] = React.useState(1);
  const [selectedFloor, setSelectedFloor] = React.useState<'down' | 'top' | null>(null);
  const [displayPrice, setDisplayPrice] = React.useState(0);
  const [totalPrice, setTotalPrice] = React.useState(0);
  const [nights, setNights] = React.useState(0);
  const [isBooking, setIsBooking] = React.useState(false);
  const [selectedPackages, setSelectedPackages] = React.useState<string[]>([]);
  const [phoneNumber, setPhoneNumber] = React.useState('');
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');

  React.useEffect(() => {
    if (userData) {
      setFullName(userData.displayName || '');
      setEmail(userData.email || '');
    }
  }, [userData]);

  React.useEffect(() => {
    async function getHouseData() {
        if (!id) return;
        setLoading(true);
        const houseRef = doc(db, "houses", id);
        const houseSnap = await getDoc(houseRef);

        if (!houseSnap.exists() || houseSnap.data().status !== 'Published') {
            setLoading(false);
            return;
        }
        
        const houseData = { id: houseSnap.id, ...houseSnap.data() } as House;
        setHouse(houseData);
        setDisplayPrice(houseData.priceDownFloor || houseData.priceTopFloor || 0);

        if (houseData.category) {
            const categoriesRef = collection(db, "categories");
            const q = query(categoriesRef, where("name", "==", houseData.category), limit(1));
            const categorySnap = await getDocs(q);
            if (!categorySnap.empty) {
                const categoryDoc = categorySnap.docs[0];
                setCategory({ id: categoryDoc.id, ...categoryDoc.data() } as Category);
            }
        }
        
        const settingsRef = doc(db, "settings", "appConfig");
        const settingsSnap = await getDoc(settingsRef);
        if (settingsSnap.exists()) {
            setPaymentMethods(settingsSnap.data().paymentMethods);
        }

        setLoading(false);
    }
    getHouseData();
  }, [id]);

  React.useEffect(() => {
    if (house && selectedFloor) {
        const floorPrice = selectedFloor === 'top' ? house.priceTopFloor : house.priceDownFloor;
        if (date?.from) {
            let numNights = 1;
            if (date.to && !isSameDay(date.from, date.to)) {
                numNights = differenceInDays(date.to, date.from);
            }
            setNights(numNights);
            setTotalPrice(numNights * floorPrice);
        } else {
            setNights(0);
            setTotalPrice(0);
        }
        setDisplayPrice(floorPrice);
    }
  }, [date, selectedFloor, house]);

  const handleBookNow = async () => {
    if (!fullName || !phoneNumber) {
        toast({ title: "Missing Information", description: "Please enter your full name and phone number.", variant: "destructive" });
        return;
    }
    if (!date?.from) {
        toast({ title: "Select Date", description: "Please select a check-in date.", variant: "destructive" });
        return;
    }
     if (!selectedFloor) {
        toast({ title: "Select Floor", description: "Please select a floor for your room.", variant: "destructive" });
        return;
    }
    
    if (startOfDay(date.from) < startOfDay(new Date())) {
        toast({ title: "Invalid Date", description: "You cannot book a date in the past.", variant: "destructive" });
        return;
    }

    setIsBooking(true);
    try {
        const fromDate = date.from;
        const toDate = !date.to || isSameDay(date.from, date.to) ? addDays(fromDate, 1) : date.to;

        const result = await saveBookingAction({
            userName: fullName,
            phoneNumber: phoneNumber,
            userEmail: email,
            houseId: house?.id,
            from: fromDate,
            to: toDate,
            guests,
            price: totalPrice,
            floor: selectedFloor,
            packages: selectedPackages,
            userId: user ? user.uid : null
        });

        if (result.success) {
            toast({
                title: "Booking Request Sent!",
                description: "Your booking is pending confirmation. You can check its status on the 'Find My Booking' page.",
            });
            router.push(`/my-booking`);
        } else {
             toast({ title: "Booking Failed", description: result.message || "Could not complete your booking.", variant: "destructive" });
        }

    } catch (error) {
        console.error("Error creating booking:", error);
        toast({ title: "Booking Failed", description: "Could not complete your booking. Please try again.", variant: "destructive" });
    } finally {
        setIsBooking(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>; // TODO: Add Skeleton
  }

  if (!house) {
    notFound();
  }

  const images = house.images && house.images.length > 0 ? house.images : [
    "https://placehold.co/800x600.png",
    "https://placehold.co/400x300.png",
    "https://placehold.co/400x300.png",
    "https://placehold.co/400x300.png",
    "https://placehold.co/400x300.png",
  ];
  const hint = house.hint || 'modern villa';


  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1 container mx-auto py-8 px-4">
        <div className="space-y-4">
          <h1 className="font-headline text-4xl md:text-5xl font-bold animate-fade-in-up">{house.name}</h1>
          <div className="flex items-center flex-wrap gap-x-4 gap-y-2 text-muted-foreground animate-fade-in-up">
            {house.category && category && (
                <Dialog>
                    <DialogTrigger asChild>
                        <Badge variant="secondary" className="cursor-pointer hover:bg-accent transition-colors">{house.category}</Badge>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>{category.name}</DialogTitle>
                            <DialogDescription>
                                {category.description || "Images for this category."}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 py-4 max-h-[70vh] overflow-y-auto">
                            {category.images && category.images.length > 0 ? (
                                category.images.map((img, index) => (
                                    <div key={index} className="relative group">
                                        <Image
                                            src={img}
                                            alt={`${category.name} image ${index + 1}`}
                                            width={300}
                                            height={300}
                                            className="rounded-md object-cover w-full aspect-square"
                                        />
                                    </div>
                                ))
                            ) : (
                                <p className="col-span-full text-center text-muted-foreground py-10">No images for this category.</p>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            )}
            <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                <span>{house.locationName}</span>
            </div>
            {house.locationUrl && (
                <Button variant="link" asChild className="p-0 h-auto">
                    <a href={house.locationUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                        View on Map <ExternalLink className="h-4 w-4" />
                    </a>
                </Button>
            )}
          </div>
        </div>

        <Dialog open={isImageModalOpen} onOpenChange={setIsImageModalOpen}>
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 md:grid-rows-2 gap-2 h-[300px] md:h-[500px] animate-zoom-in">
              <DialogTrigger asChild>
                <div className="col-span-2 row-span-2 overflow-hidden rounded-lg cursor-pointer group">
                  <Image
                    src={images[0]}
                    alt={`Main image of ${house.name}`}
                    width={800}
                    height={600}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    data-ai-hint={hint}
                  />
                </div>
              </DialogTrigger>

              {images.slice(1, 5).map((img, index) => (
                <DialogTrigger asChild key={index}>
                  <div className={`hidden md:block overflow-hidden rounded-lg cursor-pointer group ${index >= 4 ? 'md:hidden' : ''}`}>
                    <Image
                      src={img}
                      alt={`Image ${index + 2} of ${house.name}`}
                      width={400}
                      height={300}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      data-ai-hint={hint + " detail"}
                    />
                  </div>
                </DialogTrigger>
              ))}
          </div>
          <DialogContent className="max-w-screen-xl w-full h-auto p-0 bg-transparent border-none shadow-none">
              <Carousel className="w-full" opts={{ loop: true }}>
                  <CarouselContent>
                      {images.map((img: string, index: number) => (
                          <CarouselItem key={index} className="flex items-center justify-center">
                              <Image
                                  src={img}
                                  alt={`Image ${index + 1} of ${house.name}`}
                                  width={1600}
                                  height={900}
                                  className="w-auto h-auto max-w-full max-h-[90vh] object-contain rounded-lg"
                                  data-ai-hint={hint + " interior"}
                              />
                          </CarouselItem>
                      ))}
                  </CarouselContent>
                  <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-card/50 hover:bg-card/80 text-foreground" />
                  <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-card/50 hover:bg-card/80 text-foreground" />
              </Carousel>
          </DialogContent>
        </Dialog>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8 animate-slide-in-from-left">
                <Card>
                    <CardHeader>
                        <h2 className="font-headline text-2xl">About this guesthouse</h2>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground border-b pb-4 mb-4">
                            <div className="flex items-center"><Users className="h-5 w-5 mr-2 text-primary" /> {house.guests} Guests</div>
                            <div className="flex items-center"><BedDouble className="h-5 w-5 mr-2 text-primary" /> {house.bedrooms} Bedrooms</div>
                            <div className="flex items-center"><Bath className="h-5 w-5 mr-2 text-primary" /> {house.bathrooms} Bathrooms</div>
                        </div>
                        <p>{house.description}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <h2 className="font-headline text-2xl">Amenities</h2>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
                       {house.amenities?.length > 0 ? house.amenities?.map((amenity: string) => (
                         <div key={amenity} className="flex items-center">
                            <Check className="h-5 w-5 mr-2 text-primary" />
                            <span>{amenity}</span>
                         </div>
                       )) : <p>No amenities listed.</p>}
                    </CardContent>
                </Card>
                 {paymentMethods && (
                    <Card>
                        <CardHeader>
                            <h2 className="font-headline text-2xl">Payment Information</h2>
                            <CardDescription>How to pay for your booking.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {paymentMethods.momo?.number && (
                                <Alert>
                                    <Phone className="h-4 w-4" />
                                    <AlertTitle>Mobile Money (MOMO)</AlertTitle>
                                    <AlertDescription>
                                        <p>Account Name: <strong>{paymentMethods.momo.name}</strong></p>
                                        <p>Number: <strong>{paymentMethods.momo.number}</strong></p>
                                    </AlertDescription>
                                </Alert>
                            )}
                            {paymentMethods.bank?.account && (
                                 <Alert>
                                    <ExternalLink className="h-4 w-4" />
                                    <AlertTitle>Bank Transfer</AlertTitle>
                                    <AlertDescription>
                                        <p>Bank Name: <strong>{paymentMethods.bank.name}</strong></p>
                                        <p>Account Number: <strong>{paymentMethods.bank.account}</strong></p>
                                    </AlertDescription>
                                </Alert>
                            )}
                        </CardContent>
                    </Card>
                 )}
            </div>
            <div className="lg:col-span-1 animate-slide-in-from-right">
                <Card className="sticky top-24 shadow-xl">
                    <CardHeader>
                        <div className="flex flex-col">
                             <p className="text-2xl font-bold">
                                ${displayPrice.toFixed(2)} <span className="text-base font-normal text-muted-foreground">/ night</span>
                            </p>
                             <p className="text-sm text-muted-foreground">
                                Approx. {(displayPrice * RWF_EXCHANGE_RATE).toLocaleString('fr-RW')} RWF
                            </p>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 border-b pb-4">
                             <div>
                                <Label htmlFor="fullName">Full Name</Label>
                                <Input id="fullName" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Enter your full name" required />
                            </div>
                            <div>
                                <Label htmlFor="phoneNumber">Phone Number</Label>
                                <Input id="phoneNumber" type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="e.g. 078..." required/>
                            </div>
                             <div>
                                <Label htmlFor="email">Email Address (Optional)</Label>
                                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email"/>
                            </div>
                        </div>
                        <div className="grid gap-2">
                        <Label>Select Floor</Label>
                        <RadioGroup onValueChange={(value: 'down' | 'top') => setSelectedFloor(value)} className="grid grid-cols-2 gap-2">
                            <div>
                                <RadioGroupItem value="down" id="down" className="peer sr-only" />
                                <Label htmlFor="down" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Down Floor
                                        <span className="font-bold text-sm">${house.priceDownFloor.toFixed(2)}</span>
                                </Label>
                            </div>
                            <div>
                                <RadioGroupItem value="top" id="top" className="peer sr-only" />
                                <Label htmlFor="top" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                        Top Floor
                                        <span className="font-bold text-sm">${house.priceTopFloor.toFixed(2)}</span>
                                </Label>
                            </div>
                        </RadioGroup>
                        </div>
                        <div className="grid gap-2">
                            <Label>Check-in & Check-out</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className="w-full justify-start text-left font-normal"
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {date?.from ? (
                                    date.to && !isSameDay(date.from, date.to) ? (
                                        <>
                                        {format(date.from, "LLL dd, y")} -{" "}
                                        {format(date.to, "LLL dd, y")}
                                        </>
                                    ) : (
                                        format(date.from, "LLL dd, y")
                                    )
                                    ) : (
                                    <span>Pick a date</span>
                                    )}
                                </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <CalendarPicker
                                        initialFocus
                                        mode="range"
                                        defaultMonth={date?.from}
                                        selected={date}
                                        onSelect={setDate}
                                        numberOfMonths={1}
                                        disabled={(date) => date < startOfDay(new Date())}
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                        <div>
                            <Label htmlFor="guests">Guests</Label>
                            <Input id="guests" type="number" value={guests} onChange={(e) => setGuests(Math.max(1, parseInt(e.target.value, 10) || 1))} min={1} max={house.guests}/>
                        </div>

                        {house.packages && house.packages.length > 0 && (
                            <div className="space-y-2 border-t pt-4">
                                <Label>Optional Packages</Label>
                                {house.packages.map((pkg) => (
                                    <div key={pkg} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={`pkg-${pkg}`}
                                            checked={selectedPackages.includes(pkg)}
                                            onCheckedChange={(checked) => {
                                                return checked
                                                    ? setSelectedPackages((prev) => [...prev, pkg])
                                                    : setSelectedPackages((prev) => prev.filter((p) => p !== pkg));
                                            }}
                                        />
                                        <label htmlFor={`pkg-${pkg}`} className="text-sm font-normal cursor-pointer">
                                            {pkg}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        )}

                        {totalPrice > 0 && (
                            <div className="border-t pt-4 mt-4 space-y-2">
                                <div className="flex justify-between text-muted-foreground">
                                    <span>${displayPrice.toFixed(2)} x {nights} {nights === 1 ? 'night' : 'nights'}</span>
                                    <span>${totalPrice.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-bold text-lg">
                                    <span>Total</span>
                                    <span>${totalPrice.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-end text-sm text-muted-foreground">
                                    <span>Approx. {(totalPrice * RWF_EXCHANGE_RATE).toLocaleString('fr-RW')} RWF</span>
                                </div>
                            </div>
                        )}

                        <Button size="lg" className="w-full text-lg" onClick={handleBookNow} disabled={isBooking || !date?.from || totalPrice <= 0}>
                            {isBooking ? <Loader2 className="mr-2 h-5 w-5 animate-spin"/> : <PartyPopper className="mr-2 h-5 w-5"/>}
                            Request to Book
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
