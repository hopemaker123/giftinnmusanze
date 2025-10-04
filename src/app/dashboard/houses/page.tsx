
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
import { PlusCircle, Loader2, Trash2, Bed, Upload } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { HouseTable, type House } from "@/components/dashboard/house-table";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { storage, db } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import Image from "next/image";
import { useUser } from "@/hooks/use-user";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { useTranslation } from "react-i18next";
import { saveHouseAction, type RoomData } from "@/actions/houseActions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { collection, query, onSnapshot } from "firebase/firestore";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

interface RoomState {
    key: number;
    number: string;
    floor: 'top' | 'down';
    imageFiles: File[];
    existingImages: string[];
    imageUrlText: string;
}

export default function HousesPage() {
    const { userData, loading: userLoading } = useUser();
    const router = useRouter();
    const { toast } = useToast();
    const [open, setOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingHouse, setEditingHouse] = useState<House | null>(null);
    const { t } = useTranslation();

    // Form state
    const [name, setName] = useState("");
    const [locationName, setLocationName] = useState("");
    const [locationUrl, setLocationUrl] = useState("");
    const [images, setImages] = useState(""); // For main guesthouse URLs
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [priceTopFloor, setPriceTopFloor] = useState("");
    const [priceDownFloor, setPriceDownFloor] = useState("");
    const [description, setDescription] = useState("");
    const [bedrooms, setBedrooms] = useState("");
    const [bathrooms, setBathrooms] = useState("");
    const [guests, setGuests] = useState("");
    const [amenities, setAmenities] = useState("");
    const [packages, setPackages] = useState("");
    const [category, setCategory] = useState("");
    const [houseCategories, setHouseCategories] = useState<string[]>([]);
    const [rooms, setRooms] = useState<RoomState[]>([]);

    const imagePreviews = imageFiles.map(file => URL.createObjectURL(file));
    const urlImages = images.split('\n').filter(url => url.trim() !== '');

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

    useEffect(() => {
        const categoriesCollection = collection(db, "categories");
        const q = query(categoriesCollection);
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const categoriesList = querySnapshot.docs.map(doc => doc.data().name);
            setHouseCategories(categoriesList);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (editingHouse) {
            setName(editingHouse.name);
            setLocationName(editingHouse.locationName);
            setLocationUrl(editingHouse.locationUrl);
            setImages(editingHouse.images.join('\n'));
            setPriceTopFloor(String(editingHouse.priceTopFloor || ''));
            setPriceDownFloor(String(editingHouse.priceDownFloor || ''));
            setDescription(editingHouse.description);
            setBedrooms(String(editingHouse.bedrooms));
            setBathrooms(String(editingHouse.bathrooms));
            setGuests(String(editingHouse.guests));
            setAmenities(editingHouse.amenities?.join('\n') || "");
            setPackages(editingHouse.packages?.join('\n') || "");
            setCategory(editingHouse.category || "");
            setRooms(editingHouse.rooms?.map((r, i) => ({
                key: i,
                number: r.number,
                floor: r.floor,
                existingImages: r.images,
                imageFiles: [],
                imageUrlText: ''
            })) || []);
        } else {
            resetForm();
        }
    }, [editingHouse]);
    
    const resetForm = () => {
        setName(""); setLocationName(""); setLocationUrl(""); setImages("");
        setPriceTopFloor(""); setPriceDownFloor(""); setDescription("");
        setBedrooms(""); setBathrooms(""); setGuests(""); setAmenities("");
        setPackages(""); setCategory(""); setImageFiles([]); setEditingHouse(null);
        setRooms([]);
    };

    const handleOpenChange = (isOpen: boolean) => {
        setOpen(isOpen);
        if (!isOpen) {
            resetForm();
        }
    }
    
    const handleEdit = (house: House) => {
        setEditingHouse(house);
        setOpen(true);
    };

    // Room Management Handlers
    const addRoom = () => {
        setRooms(prev => [...prev, { key: Date.now(), number: '', floor: 'down', imageFiles: [], existingImages: [], imageUrlText: '' }]);
    };

    const removeRoom = (key: number) => {
        setRooms(prev => prev.filter(r => r.key !== key));
    };

    const handleRoomChange = (key: number, field: 'number' | 'floor' | 'imageUrlText', value: string) => {
        setRooms(prev => prev.map(r => r.key === key ? { ...r, [field]: value } : r));
    };

    const handleRoomImageChange = (key: number, e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            setRooms(prev => prev.map(r => r.key === key ? { ...r, imageFiles: [...r.imageFiles, ...files] } : r));
        }
    };
    
    const removeRoomImage = (roomKey: number, index: number, type: 'existing' | 'new' | 'url') => {
        setRooms(prev => prev.map(r => {
            if (r.key === roomKey) {
                if (type === 'existing') {
                    return { ...r, existingImages: r.existingImages.filter((_, i) => i !== index) };
                } else if (type === 'new') {
                    return { ...r, imageFiles: r.imageFiles.filter((_, i) => i !== index) };
                } else { // 'url'
                     const urls = r.imageUrlText.split('\n').filter(url => url.trim());
                     urls.splice(index, 1);
                     return { ...r, imageUrlText: urls.join('\n') };
                }
            }
            return r;
        }));
    };

    // Main Image Handlers
    const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) setImageFiles(prev => [...prev, ...Array.from(e.target.files)]);
    };
    const removeNewImage = (index: number) => setImageFiles(prev => prev.filter((_, i) => i !== index));
    const removeUrlImage = (index: number) => setImages(prev => prev.split('\n').filter((_, i) => i !== index).join('\n'));

    const handleSaveHouse = async () => {
        if (!name || !priceTopFloor || !priceDownFloor || !bedrooms || !bathrooms || !guests || !category) {
            toast({ title: "Missing Fields", description: "Please fill out all required fields.", variant: "destructive" });
            return;
        }

        setIsSubmitting(true);
        try {
            // Upload main images
            const newUploadedUrls = await Promise.all(
              imageFiles.map(file => uploadBytes(ref(storage, `houses/${Date.now()}-${file.name}`), file).then(snap => getDownloadURL(snap.ref)))
            );
            const urlsFromTextarea = images.split('\n').filter(url => url.trim() !== '');
            const finalImageUrls = [...urlsFromTextarea, ...newUploadedUrls];

            // Upload room images and structure room data
            const finalRoomsData: RoomData[] = await Promise.all(
                rooms.map(async (room) => {
                    const newRoomImageUrls = await Promise.all(
                        room.imageFiles.map(file => uploadBytes(ref(storage, `houses/rooms/${Date.now()}-${file.name}`), file).then(snap => getDownloadURL(snap.ref)))
                    );
                    const roomUrlsFromTextarea = room.imageUrlText.split('\n').filter(url => url.trim() !== '');
                    return {
                        number: room.number,
                        floor: room.floor,
                        images: [...room.existingImages, ...roomUrlsFromTextarea, ...newRoomImageUrls]
                    };
                })
            );

            const houseData = {
                name, locationName, locationUrl, description, category,
                images: finalImageUrls,
                priceTopFloor: parseFloat(priceTopFloor),
                priceDownFloor: parseFloat(priceDownFloor),
                bedrooms: parseInt(bedrooms, 10),
                bathrooms: parseInt(bathrooms, 10),
                guests: parseInt(guests, 10),
                amenities: amenities.split('\n').map(a => a.trim()).filter(a => a),
                packages: packages.split('\n').map(p => p.trim()).filter(p => p),
                rooms: finalRoomsData,
            };

            const result = await saveHouseAction({ id: editingHouse?.id, ...houseData });

            if (result.success) {
                toast({ title: editingHouse ? "Guesthouse Updated!" : "Guesthouse Added!", description: `"${name}" has been successfully saved.` });
                handleOpenChange(false);
            } else {
                 toast({ title: "Error", description: result.message, variant: "destructive" });
            }

        } catch (error) {
            console.error("Error saving document: ", error);
            toast({ title: "Error", description: "Could not save the guesthouse. Please try again.", variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    if (userLoading || !userData || userData.role !== 'admin') return <Skeleton className="h-96 w-full" />;

  return (
    <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-lg font-semibold md:text-2xl font-headline">{t('HousesPage.title')}</h1>
                <p className="text-muted-foreground">{t('HousesPage.description')}</p>
            </div>
            <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogTrigger asChild>
                    <Button size="sm" className="gap-1"><PlusCircle className="h-3.5 w-3.5" /><span>Add Guesthouse</span></Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="font-headline">{editingHouse ? 'Edit Guesthouse' : 'Add New Guesthouse'}</DialogTitle>
                        <DialogDescription>{editingHouse ? 'Update details for this guesthouse.' : "Fill in the details for your new guesthouse."}</DialogDescription>
                    </DialogHeader>
                    <div className="max-h-[75vh] overflow-y-auto pr-4 -mr-4 py-4 grid gap-4">
                        <Accordion type="multiple" defaultValue={['item-1', 'item-2']} className="w-full">
                            <AccordionItem value="item-1">
                                <AccordionTrigger>Guesthouse Details</AccordionTrigger>
                                <AccordionContent className="grid grid-cols-2 gap-4 pt-4">
                                    <div className="col-span-2 grid gap-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. The Cozy Corner" />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="category">Category</Label>
                                        <Select onValueChange={setCategory} value={category} disabled={houseCategories.length === 0}>
                                            <SelectTrigger><SelectValue placeholder={houseCategories.length > 0 ? "Select a category" : "Create a category first"} /></SelectTrigger>
                                            <SelectContent>{houseCategories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}</SelectContent>
                                        </Select>
                                    </div>
                                     <div className="grid gap-2">
                                        <Label htmlFor="locationName">Location</Label>
                                        <Input id="locationName" value={locationName} onChange={(e) => setLocationName(e.target.value)} placeholder="e.g. Kigali, Rwanda" />
                                    </div>
                                    <div className="col-span-2 grid gap-2">
                                        <Label htmlFor="locationUrl">Maps URL</Label>
                                        <Input id="locationUrl" value={locationUrl} onChange={(e) => setLocationUrl(e.target.value)} placeholder="https://maps.app.goo.gl/..." />
                                    </div>
                                    <div className="col-span-2 grid gap-2">
                                        <Label htmlFor="description">Description</Label>
                                        <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A short, appealing description." />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="priceDownFloor">Down Floor Price ($)</Label>
                                        <Input id="priceDownFloor" value={priceDownFloor} onChange={(e) => setPriceDownFloor(e.target.value)} type="number" placeholder="e.g. 100" />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="priceTopFloor">Top Floor Price ($)</Label>
                                        <Input id="priceTopFloor" value={priceTopFloor} onChange={(e) => setPriceTopFloor(e.target.value)} type="number" placeholder="e.g. 150" />
                                    </div>
                                    <div className="grid gap-2"><Label htmlFor="bedrooms">Bedrooms</Label><Input id="bedrooms" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} type="number" placeholder="e.g. 5" /></div>
                                    <div className="grid gap-2"><Label htmlFor="bathrooms">Bathrooms</Label><Input id="bathrooms" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} type="number" placeholder="e.g. 3" /></div>
                                    <div className="grid gap-2"><Label htmlFor="guests">Max Guests</Label><Input id="guests" value={guests} onChange={(e) => setGuests(e.target.value)} type="number" placeholder="e.g. 8" /></div>
                                </AccordionContent>
                            </AccordionItem>
                             <AccordionItem value="item-2">
                                <AccordionTrigger>Guesthouse Images &amp; Media</AccordionTrigger>
                                <AccordionContent className="grid gap-4 pt-4">
                                     <div className="space-y-2">
                                         {(urlImages.length > 0 || imagePreviews.length > 0) && (
                                            <div className="grid grid-cols-4 gap-2 p-2 border rounded-md">
                                                {urlImages.map((url, i) => (<div key={`url-${i}`} className="relative group"><Image src={url} alt="URL" width={100} height={100} className="rounded-md object-cover w-full aspect-square" /><Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => removeUrlImage(i)}><Trash2 className="h-3 w-3" /></Button></div>))}
                                                {imagePreviews.map((url, i) => (<div key={`new-${i}`} className="relative group"><Image src={url} alt="Preview" width={100} height={100} className="rounded-md object-cover w-full aspect-square" /><Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => removeNewImage(i)}><Trash2 className="h-3 w-3" /></Button></div>))}
                                            </div>
                                        )}
                                        <div><Label htmlFor="image-upload">Upload from computer</Label><Input id="image-upload" type="file" multiple accept="image/*" onChange={handleImageFileChange} /></div>
                                        <div><Label htmlFor="images-url">...or add by URL</Label><Textarea id="images-url" value={images} onChange={(e) => setImages(e.target.value)} placeholder="Enter image URLs, one per line" /></div>
                                    </div>
                                    <div className="grid gap-2"><Label htmlFor="amenities">Amenities</Label><Textarea id="amenities" value={amenities} onChange={(e) => setAmenities(e.target.value)} placeholder="One per line (e.g., Wifi, Pool)" /></div>
                                    <div className="grid gap-2"><Label htmlFor="packages">Optional Packages</Label><Textarea id="packages" value={packages} onChange={(e) => setPackages(e.target.value)} placeholder="One per line (e.g., Breakfast)" /></div>
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-3">
                                <AccordionTrigger>Room Management</AccordionTrigger>
                                <AccordionContent className="space-y-4 pt-4">
                                    {rooms.map((room, index) => (
                                        <div key={room.key} className="p-4 border rounded-lg space-y-4 relative">
                                            <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => removeRoom(room.key)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="grid gap-2"><Label htmlFor={`room-no-${index}`}>Room Number</Label><Input id={`room-no-${index}`} value={room.number} onChange={(e) => handleRoomChange(room.key, 'number', e.target.value)} placeholder="e.g. 101" /></div>
                                                <div className="grid gap-2"><Label htmlFor={`room-floor-${index}`}>Floor</Label><Select value={room.floor} onValueChange={(v: 'top' | 'down') => handleRoomChange(room.key, 'floor', v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="down">Down Floor</SelectItem><SelectItem value="top">Top Floor</SelectItem></SelectContent></Select></div>
                                            </div>
                                            <div className="grid gap-2">
                                                <Label>Room Images</Label>
                                                {(() => {
                                                    const urlRoomImages = room.imageUrlText.split('\n').filter(url => url.trim() !== '');
                                                    const newRoomImagePreviews = room.imageFiles.map(file => URL.createObjectURL(file));

                                                    if (room.existingImages.length > 0 || newRoomImagePreviews.length > 0 || urlRoomImages.length > 0) {
                                                        return (
                                                            <div className="grid grid-cols-5 gap-2 mt-2">
                                                                {room.existingImages.map((img, i) => (
                                                                    <div key={`re-${i}`} className="relative group">
                                                                        <Image src={img} alt="Existing" width={80} height={80} className="rounded-md object-cover w-full aspect-square" />
                                                                        <Button variant="destructive" size="icon" className="absolute -top-1 -right-1 h-5 w-5 opacity-0 group-hover:opacity-100" onClick={() => removeRoomImage(room.key, i, 'existing')}><Trash2 className="h-3 w-3" /></Button>
                                                                    </div>
                                                                ))}
                                                                {urlRoomImages.map((img, i) => (
                                                                    <div key={`ru-${i}`} className="relative group">
                                                                        <Image src={img} alt="URL" width={80} height={80} className="rounded-md object-cover w-full aspect-square" />
                                                                        <Button variant="destructive" size="icon" className="absolute -top-1 -right-1 h-5 w-5 opacity-0 group-hover:opacity-100" onClick={() => removeRoomImage(room.key, i, 'url')}><Trash2 className="h-3 w-3" /></Button>
                                                                    </div>
                                                                ))}
                                                                {newRoomImagePreviews.map((previewUrl, i) => (
                                                                    <div key={`rf-${i}`} className="relative group">
                                                                        <Image src={previewUrl} alt="New" width={80} height={80} className="rounded-md object-cover w-full aspect-square" />
                                                                        <Button variant="destructive" size="icon" className="absolute -top-1 -right-1 h-5 w-5 opacity-0 group-hover:opacity-100" onClick={() => removeRoomImage(room.key, i, 'new')}><Trash2 className="h-3 w-3" /></Button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        );
                                                    }
                                                    return null;
                                                })()}
                                                
                                                <div className="space-y-2 mt-2">
                                                    <div>
                                                        <Label htmlFor={`room-img-upload-${index}`} className="text-xs font-normal text-muted-foreground">Upload from computer</Label>
                                                        <Input id={`room-img-upload-${index}`} type="file" multiple accept="image/*" onChange={(e) => handleRoomImageChange(room.key, e)} />
                                                    </div>
                                                    <div className="relative">
                                                        <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                                                        <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">Or</span></div>
                                                    </div>
                                                    <div>
                                                        <Label htmlFor={`room-img-url-${index}`} className="text-xs font-normal text-muted-foreground">...or add by URL</Label>
                                                        <Textarea 
                                                            id={`room-img-url-${index}`}
                                                            value={room.imageUrlText}
                                                            onChange={(e) => handleRoomChange(room.key, 'imageUrlText', e.target.value)}
                                                            placeholder="Enter image URLs, one per line"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <Button variant="outline" className="w-full" onClick={addRoom}><Bed className="mr-2 h-4 w-4" /> Add Another Room</Button>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>
                    <DialogFooter className="mt-4">
                        <Button onClick={handleSaveHouse} disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
        <HouseTable onEdit={handleEdit} key={isSubmitting.toString()} />
    </div>
  )
}
