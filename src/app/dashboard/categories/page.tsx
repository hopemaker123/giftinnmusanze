"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PlusCircle, Loader2, Trash2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CategoryTable, type Category } from "@/components/dashboard/category-table";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { storage } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import Image from "next/image";
import { useUser } from "@/hooks/use-user";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { saveCategoryAction } from "@/actions/categoryActions";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";


export default function CategoriesPage() {
    const { userData, loading: userLoading } = useUser();
    const router = useRouter();
    const { toast } = useToast();
    const [open, setOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);

    // Form state
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [images, setImages] = useState(""); // For URLs in textarea
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);

    useEffect(() => {
        if (!userLoading && (!userData || userData.role !== 'admin')) {
            toast({
                title: "Access Denied",
                description: "You do not have permission to view this page.",
                variant: "destructive",
            });
            router.push('/dashboard');
        }
    }, [userData, userLoading, router, toast]);

    // Create image previews for newly selected files
    useEffect(() => {
        const newPreviews = imageFiles.map(file => URL.createObjectURL(file));
        setImagePreviews(newPreviews);
    
        return () => {
          newPreviews.forEach(url => URL.revokeObjectURL(url));
        };
    }, [imageFiles]);

    useEffect(() => {
      if (editingCategory) {
        setName(editingCategory.name);
        setDescription(editingCategory.description);
        setImages(editingCategory.images.join('\n'));
      } else {
        resetForm();
      }
    }, [editingCategory]);

    const resetForm = () => {
        setName("");
        setDescription("");
        setImages("");
        setImageFiles([]);
        setImagePreviews([]);
        setEditingCategory(null);
    };

    const handleOpenChange = (isOpen: boolean) => {
        setOpen(isOpen);
        if (!isOpen) {
            resetForm();
        }
    }
    
    const handleEdit = (category: Category) => {
        setEditingCategory(category);
        setOpen(true);
    };

    const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            setImageFiles(prev => [...prev, ...newFiles]);
        }
    };
    
    const removeNewImage = (index: number) => {
        setImageFiles(prev => prev.filter((_, i) => i !== index));
    };
    
    const removeUrlImage = (index: number) => {
        const urlList = images.split('\n').filter(url => url.trim() !== '');
        const updatedUrls = urlList.filter((_, i) => i !== index);
        setImages(updatedUrls.join('\n'));
    };

    const handleSaveCategory = async () => {
        if (!name) {
            toast({
                title: "Missing Name",
                description: "Please provide a name for the category.",
                variant: "destructive",
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const newUploadedUrls = await Promise.all(
              imageFiles.map(async (file) => {
                const storageRef = ref(storage, `categories/${Date.now()}-${file.name}`);
                await uploadBytes(storageRef, file);
                return getDownloadURL(storageRef);
              })
            );
            
            const urlsFromTextarea = images.split('\n').filter(url => url.trim() !== '');
            const finalImageUrls = [...urlsFromTextarea, ...newUploadedUrls];

            const categoryData = {
                name,
                description,
                images: finalImageUrls,
            };

            const result = await saveCategoryAction({
                id: editingCategory?.id,
                ...categoryData
            });

            if (result.success) {
                toast({
                    title: editingCategory ? "Category Updated!" : "Category Added!",
                    description: `"${name}" has been successfully saved.`,
                });
                 resetForm();
                setOpen(false);
            } else {
                 toast({
                    title: "Error",
                    description: result.message,
                    variant: "destructive",
                });
            }

        } catch (error) {
            console.error("Error saving category: ", error);
            toast({
                title: "Error",
                description: "Could not save the category. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const urlImages = images.split('\n').filter(url => url.trim() !== '');

    if (userLoading || !userData || userData.role !== 'admin') {
        return (
            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div>
                        <Skeleton className="h-8 w-64" />
                        <Skeleton className="h-4 w-80 mt-2" />
                    </div>
                    <Skeleton className="h-9 w-32" />
                </div>
                <Card>
                    <CardContent className="p-0">
                        <Table>
                             <TableHeader>
                                <TableRow>
                                    <TableHead className="hidden sm:table-cell w-20">Image</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead className="hidden md:table-cell">Description</TableHead>
                                    <TableHead><span className="sr-only">Actions</span></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                 {Array.from({ length: 3 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell className="hidden sm:table-cell"><Skeleton className="h-10 w-10 rounded-md" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                                        <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-[250px]" /></TableCell>
                                        <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        )
    }

  return (
    <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-lg font-semibold md:text-2xl font-headline">
                    Category Management
                </h1>
                <p className="text-muted-foreground">
                    Define and manage your property categories.
                </p>
            </div>
            <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogTrigger asChild>
                    <Button size="sm" className="gap-1">
                        <PlusCircle className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Add Category
                        </span>
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[525px]">
                    <DialogHeader>
                        <DialogTitle className="font-headline">{editingCategory ? 'Edit Category' : 'Add New Category'}</DialogTitle>
                        <DialogDescription>
                           {editingCategory ? 'Update the details for this category.' : "Fill in the details for your new category. Click save when you're done."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Name</Label>
                            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Villas" className="col-span-3" />
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="description" className="text-right">Description</Label>
                            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A short description of this category." className="col-span-3" />
                        </div>
                        
                        <div className="grid grid-cols-4 items-start gap-4">
                            <Label className="text-right pt-2">Images</Label>
                            <div className="col-span-3 space-y-4">
                                {(urlImages.length > 0 || imagePreviews.length > 0) && (
                                    <div className="grid grid-cols-3 gap-2 p-2 border rounded-md">
                                        {urlImages.map((url, index) => (
                                            <div key={`url-${index}`} className="relative group">
                                                <Image src={url} alt="URL image" width={100} height={100} className="rounded-md object-cover w-full aspect-square" />
                                                <Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeUrlImage(index)}>
                                                    <Trash2 className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        ))}
                                        {imagePreviews.map((previewUrl, index) => (
                                            <div key={`new-${index}`} className="relative group">
                                                <Image src={previewUrl} alt="New image" width={100} height={100} className="rounded-md object-cover w-full aspect-square" />
                                                <Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeNewImage(index)}>
                                                    <Trash2 className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <div>
                                    <Label htmlFor="image-upload" className="text-sm font-medium">Upload from computer</Label>
                                    <Input id="image-upload" type="file" multiple accept="image/*" onChange={handleImageFileChange} className="mt-1" />
                                </div>
                                <div>
                                    <Label htmlFor="images-url" className="text-sm font-medium">...or add by URL</Label>
                                    <Textarea id="images-url" value={images} onChange={(e) => setImages(e.target.value)} placeholder="Enter image URLs, one per line" className="mt-1" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleSaveCategory} disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
        <CategoryTable onEdit={handleEdit} key={isSubmitting.toString()} />
    </div>
  )
}
