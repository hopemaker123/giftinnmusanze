
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { ArrowRight, MapPin, BedDouble, Bath } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where, limit } from "firebase/firestore";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";

const RWF_EXCHANGE_RATE = 1300;

interface House {
  id: string;
  name: string;
  locationName: string;
  priceTopFloor: number;
  priceDownFloor: number;
  images: string[];
  hint: string;
  bedrooms: number;
  bathrooms: number;
  status: 'Published' | 'Draft';
  category: string;
}

async function getFeaturedHouses(): Promise<House[]> {
  const housesRef = collection(db, "houses");
  const q = query(housesRef, where("status", "==", "Published"), limit(6));
  const querySnapshot = await getDocs(q);
  const houses = querySnapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      name: data.name,
      locationName: data.locationName,
      priceTopFloor: data.priceTopFloor,
      priceDownFloor: data.priceDownFloor,
      images: data.images || [],
      hint: data.hint || 'house',
      bedrooms: data.bedrooms,
      bathrooms: data.bathrooms,
      status: data.status,
      category: data.category,
    }
  });
  return houses as House[];
}

export default async function Home() {
  const featuredHouses = await getFeaturedHouses();

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1">
        <section 
          className="relative py-20 md:py-32 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('https://i.ibb.co/39zfQk2b/new.jpg')" }}
          data-ai-hint="cozy guesthouse exterior"
        >
          <div className="absolute inset-0 bg-black/50" />
          <div className="container mx-auto text-center px-4 relative z-10 animate-fade-in-up">
            <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-white">
              Your Perfect <span className="text-primary">Guesthouse Getaway</span>
            </h1>
            <p className="mt-6 text-lg md:text-xl max-w-2xl mx-auto text-gray-200">
              Discover and book unique rooms in our cozy guesthouse. Comfort, quality, and unforgettable experiences await.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/dashboard">
                  Explore Guesthouses <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/register">
                  Become a Host
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="font-headline text-3xl md:text-4xl font-bold text-center animate-fade-in-up">Featured Guesthouses</h2>
            <p className="mt-4 text-muted-foreground text-center max-w-xl mx-auto animate-fade-in-up">
              Handpicked guesthouses that promise a remarkable stay, combining comfort with exceptional amenities.
            </p>
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredHouses.map((house) => {
                const validPrices = [house.priceTopFloor, house.priceDownFloor].filter(p => typeof p === 'number' && isFinite(p));
                const startingPrice = validPrices.length > 0 ? Math.min(...validPrices) : 0;
                
                return (
                  <Card key={house.id} className="group overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col animate-fade-in-up cursor-pointer">
                    <CardHeader className="p-0 overflow-hidden relative">
                      <Image
                        src={house.images[0] || 'https://i.ibb.co/3sWf5qf/new.jpg'}
                        alt={house.name}
                        width={600}
                        height={400}
                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                        data-ai-hint={house.hint}
                      />
                      {house.category && (
                          <Badge className="absolute top-2 right-2">{house.category}</Badge>
                      )}
                    </CardHeader>
                    <CardContent className="pt-6 flex-1 flex flex-col">
                      <h3 className="font-headline text-2xl font-bold">{house.name}</h3>
                      <div className="flex items-center text-muted-foreground mt-2">
                        <MapPin className="h-4 w-4 mr-2" />
                        <span>{house.locationName}</span>
                      </div>
                      <div className="flex items-center space-x-4 mt-4 text-muted-foreground">
                          <div className="flex items-center">
                              <BedDouble className="h-5 w-5 mr-2 text-primary" />
                              <span>{house.bedrooms} Beds</span>
                          </div>
                          <div className="flex items-center">
                              <Bath className="h-5 w-5 mr-2 text-primary" />
                              <span>{house.bathrooms} Baths</span>
                          </div>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-between items-center">
                      <div className="flex flex-col">
                         {startingPrice > 0 ? (
                          <>
                            <p className="font-bold text-xl">
                              From ${startingPrice.toFixed(2)}
                              <span className="text-muted-foreground text-base font-normal">/night</span>
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Approx. {(startingPrice * RWF_EXCHANGE_RATE).toLocaleString('fr-RW')} RWF
                            </p>
                          </>
                        ) : (
                          <p className="text-base text-muted-foreground">Price not set</p>
                        )}
                      </div>
                      <Button asChild variant="secondary">
                         <Link href={`/houses/${house.id}`}>Book Now</Link>
                      </Button>
                    </CardFooter>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
