
"use client";

import type { RoomData } from "@/actions/houseActions";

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
    rooms?: RoomData[];
}
