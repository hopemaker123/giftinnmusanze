'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/firebase';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { z } from 'zod';

export interface CategoryFormDataType {
    id?: string;
    name: string;
    description: string;
    images: string[];
}

const CategorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required."),
  description: z.string(),
  images: z.array(z.string().url("Invalid image URL provided.").or(z.literal(''))).min(1, "At least one image is required."),
});


// Save or Update a Category
export async function saveCategoryAction(data: Omit<CategoryFormDataType, 'id'> & { id?: string }) {
    try {
        const validation = CategorySchema.safeParse({ ...data, images: data.images.filter(img => img) });

        if (!validation.success) {
            return { success: false, message: "Invalid data: " + validation.error.errors.map(e => e.message).join(', ') };
        }
        
        const { id, ...categoryData } = validation.data;

        if (id) {
            // Update existing category
            const categoryRef = doc(db, "categories", id);
            await updateDoc(categoryRef, categoryData);
        } else {
            // Add new category
            await addDoc(collection(db, "categories"), {
                ...categoryData,
                createdAt: serverTimestamp(),
            });
        }
        
        revalidatePath('/dashboard/categories');
        revalidatePath('/'); // Revalidate home page in case categories are displayed there
        return { success: true, message: `Category "${data.name}" saved successfully.` };

    } catch (error) {
        console.error("Error in saveCategoryAction:", error);
        return { success: false, message: "Failed to save the category." };
    }
}

// Delete a Category
export async function deleteCategoryAction(id: string) {
    try {
        await deleteDoc(doc(db, "categories", id));
        revalidatePath('/dashboard/categories');
        revalidatePath('/');
        return { success: true, message: "Category deleted successfully." };
    } catch (error) {
        console.error("Error in deleteCategoryAction:", error);
        return { success: false, message: "Failed to delete the category." };
    }
}
