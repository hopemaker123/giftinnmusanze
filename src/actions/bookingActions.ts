'use server';

import { z } from 'zod';
import { collection, query, where, getDocs, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { revalidatePath } from 'next/cache';

const BookingSchema = z.object({
  userName: z.string().min(1, "Full name is required."),
  phoneNumber: z.string().min(1, "Phone number is required."),
  userEmail: z.string().email("Invalid email address.").optional().or(z.literal('')),
  houseId: z.string(),
  from: z.date(),
  to: z.date(),
  guests: z.number().int().min(1),
  price: z.number(),
  floor: z.enum(['top', 'down']),
  packages: z.array(z.string()),
  userId: z.string().optional().nullable(),
});

export async function saveBookingAction(data: {
    userName: string;
    phoneNumber: string;
    userEmail?: string;
    houseId: string | undefined;
    from: Date | undefined;
    to: Date | undefined;
    guests: number;
    price: number;
    floor: 'top' | 'down' | null;
    packages: string[];
    userId: string | null;
}) {
    const validation = BookingSchema.safeParse({ ...data, from: data.from, to: data.to, guests: Number(data.guests), floor: data.floor, userId: data.userId });
     if (!validation.success) {
        return { success: false, message: "Invalid data: " + validation.error.errors.map(e => e.message).join(', ') };
    }

    try {
        const docRef = await addDoc(collection(db, "bookings"), {
            ...validation.data,
            from: Timestamp.fromDate(validation.data.from),
            to: Timestamp.fromDate(validation.data.to),
            status: "Pending",
            createdAt: serverTimestamp(),
        });
        
        // Create a notification for admins
        await addDoc(collection(db, "notifications"), {
            title: "New Booking Request",
            message: `A new booking request was submitted by ${validation.data.userName}.`,
            type: "booking_request",
            target: "admin", // To identify it's for admins
            relatedId: docRef.id,
            createdAt: serverTimestamp(),
        });

        revalidatePath('/dashboard/bookings');
        return { success: true, message: "Booking request sent successfully." };
    } catch (error) {
        console.error("Error creating booking:", error);
        return { success: false, message: "Failed to send booking request." };
    }
}


export async function findBookingAction(formData: FormData) {
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;

    if (!name || !phone) {
        return { error: 'Please provide both name and phone number.' };
    }

    try {
        const bookingsRef = collection(db, "bookings");
        const q = query(bookingsRef, 
            where("userName", "==", name), 
            where("phoneNumber", "==", phone)
        );

        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
            return { error: 'No booking found with those details.' };
        }
        
        const housesSnap = await getDocs(collection(db, "houses"));
        const housesMap = new Map(housesSnap.docs.map(doc => [doc.id, doc.data()]));

        const bookings = querySnapshot.docs.map(doc => {
            const data = doc.data();
            const house = housesMap.get(data.houseId);
            return {
                id: doc.id,
                houseName: house?.name || "Unknown Guesthouse",
                houseImage: house?.images?.[0] || 'https://placehold.co/600x400.png',
                from: data.from.toDate().toLocaleDateString(),
                to: data.to.toDate().toLocaleDateString(),
                status: data.status,
                guests: data.guests,
                floor: data.floor,
                packages: data.packages,
                price: data.price,
            };
        });

        return { bookings };

    } catch (error) {
        console.error("Error finding booking: ", error);
        return { error: 'An error occurred while searching for your booking.' };
    }
}
