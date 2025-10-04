
'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/firebase';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { z } from 'zod';

export interface RoomData {
    number: string;
    floor: 'top' | 'down';
    images: string[];
}

// A type for the data coming from the client form
export interface HouseFormDataType {
    id?: string;
    name: string;
    description: string;
    locationName: string;
    locationUrl: string;
    priceTopFloor: number;
    priceDownFloor: number;
    bedrooms: number;
    bathrooms: number;
    guests: number;
    images: string[];
    amenities: string[];
    packages: string[];
    category: string;
    rooms: RoomData[];
}

const RoomSchema = z.object({
    number: z.string().min(1, "Room number cannot be empty."),
    floor: z.enum(['top', 'down']),
    images: z.array(z.string().url("Invalid room image URL.")),
});

const HouseSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1, "Name is required."),
    description: z.string(),
    locationName: z.string(),
    locationUrl: z.string().url("Invalid Google Maps URL.").or(z.literal('')),
    priceTopFloor: z.number().min(0),
    priceDownFloor: z.number().min(0),
    bedrooms: z.number().int().min(1),
    bathrooms: z.number().int().min(1),
    guests: z.number().int().min(1),
    images: z.array(z.string().url("Invalid guesthouse image URL.")).min(1, "At least one guesthouse image is required."),
    amenities: z.array(z.string()),
    packages: z.array(z.string()),
    category: z.string().min(1, "Category is required."),
    rooms: z.array(RoomSchema),
});


// Save or Update a Guesthouse
export async function saveHouseAction(data: Omit<HouseFormDataType, 'id'> & { id?: string }) {
    try {
        const validation = HouseSchema.safeParse(data);
        if (!validation.success) {
            console.error("Zod validation error:", validation.error.flatten().fieldErrors);
            return { success: false, message: "Invalid data provided: " + validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ') };
        }

        const { id, ...houseData } = validation.data;

        if (id) {
            // Update existing guesthouse
            const houseRef = doc(db, "houses", id);
            await updateDoc(houseRef, houseData);
        } else {
            // Add new guesthouse
            await addDoc(collection(db, "houses"), {
                ...houseData,
                status: "Draft",
                createdAt: serverTimestamp(),
            });
        }
        
        revalidatePath('/dashboard/houses');
        revalidatePath('/');
        return { success: true, message: `Guesthouse "${data.name}" saved successfully.` };

    } catch (error) {
        console.error("Error in saveHouseAction:", error);
        return { success: false, message: "Failed to save the guesthouse." };
    }
}

// Delete a Guesthouse
export async function deleteHouseAction(id: string) {
    try {
        await deleteDoc(doc(db, "houses", id));
        revalidatePath('/dashboard/houses');
        revalidatePath('/');
        return { success: true, message: "Guesthouse deleted successfully." };
    } catch (error) {
        console.error("Error in deleteHouseAction:", error);
        return { success: false, message: "Failed to delete the guesthouse." };
    }
}

// Toggle Guesthouse Publish Status
export async function toggleHouseStatusAction(id: string, currentStatus: 'Published' | 'Draft') {
    try {
        const newStatus = currentStatus === "Published" ? "Draft" : "Published";
        await updateDoc(doc(db, "houses", id), { status: newStatus });
        revalidatePath('/dashboard/houses');
        revalidatePath('/');
        return { success: true, message: "Guesthouse status updated." };
    } catch (error) {
        console.error("Error in toggleHouseStatusAction:", error);
        return { success: false, message: "Failed to update guesthouse status." };
    }
}
