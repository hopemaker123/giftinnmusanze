
"use client";

import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { HouseTableRow } from "./house-table-row";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export interface House {
    id: string;
    name: string;
    description: string;
    locationName: string;
    locationUrl: string;
    bedrooms: number;
    bathrooms: number;
    guests: number;
    priceTopFloor: number;
    priceDownFloor: number;
    status: "Published" | "Draft";
    images: string[];
    amenities?: string[];
    packages?: string[];
    category: string;
}

export function HouseTable({ onEdit }: { onEdit: (house: House) => void; }) {
    const [houses, setHouses] = useState<House[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        const housesCollection = collection(db, "houses");
        const q = query(housesCollection, orderBy("createdAt", "desc"));
        
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const housesList = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as House));
            setHouses(housesList);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching houses from Firestore:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);
    
    return (
         <Card>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="hidden sm:table-cell w-[200px]">ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead className="hidden md:table-cell">Category</TableHead>
                            <TableHead className="hidden md:table-cell">Location</TableHead>
                            <TableHead className="hidden lg:table-cell">Beds</TableHead>
                            <TableHead className="hidden lg:table-cell">Baths</TableHead>
                            <TableHead className="hidden lg:table-cell">Guests</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Map</TableHead>
                            <TableHead><span className="sr-only">Actions</span></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                             Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-[150px]" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-[80px]" /></TableCell>
                                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-[120px]" /></TableCell>
                                    <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-[30px]" /></TableCell>
                                    <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-[30px]" /></TableCell>
                                    <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-[30px]" /></TableCell>
                                    <TableCell><Skeleton className="h-6 w-[80px] rounded-full" /></TableCell>
                                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                                </TableRow>
                            ))
                        ) : houses.length > 0 ? (
                            houses.map(house => (
                                <HouseTableRow key={house.id} house={house} onEdit={onEdit} />
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={10} className="text-center h-24">
                                    No guesthouses found. Add one to get started!
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
