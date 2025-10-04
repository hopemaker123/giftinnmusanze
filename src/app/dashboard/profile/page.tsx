
"use client";

import { useState, useEffect } from 'react';
import { useUser } from '@/hooks/use-user';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { auth, db, storage, messaging } from '@/lib/firebase';
import { updateProfile } from 'firebase/auth';
import { doc, updateDoc, arrayUnion, arrayRemove, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Switch } from '@/components/ui/switch';
import { getToken } from 'firebase/messaging';

export default function ProfilePage() {
  const { user, userData, loading } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const { t } = useTranslation();

  const [displayName, setDisplayName] = useState('');
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (userData) {
      setDisplayName(userData.displayName || '');
      setImagePreview(userData.photoURL || null);
      setNotificationsEnabled(userData.notificationsEnabled !== false);
    }
  }, [userData]);

  const handleNotificationToggle = async (enabled: boolean) => {
    setNotificationsEnabled(enabled);
    if (!user || !messaging) {
      toast({
        title: "Cannot Change Setting",
        description: "User not logged in or messaging is not available.",
        variant: "destructive"
      });
      setNotificationsEnabled(!enabled); // revert
      return;
    }

    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, { notificationsEnabled: enabled });

      if (enabled) {
        // Request permission and get token
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          // IMPORTANT: You need to generate this VAPID key in the Firebase Console
          // Project Settings > Cloud Messaging > Web configuration > Generate key pair
          const vapidKey = "BL5-81Q1yX_m9J3X-mH-mYI-Y3Z-3Q3Y-I5B-7U9X-7Z5Y_v2B-mYI"; // Replace with your actual VAPID key
          const currentToken = await getToken(messaging, { vapidKey });
          
          if (currentToken) {
            await updateDoc(userDocRef, { fcmTokens: arrayUnion(currentToken) });
            toast({ title: "Notifications Enabled!", description: "You will now receive updates on this device." });
          } else {
            toast({ title: "Could not get token", description: "No registration token available. Request permission to generate one.", variant: 'destructive' });
            setNotificationsEnabled(false); // Revert toggle if no token
            await updateDoc(userDocRef, { notificationsEnabled: false });
          }
        } else {
          toast({ title: "Permission Denied", description: "You have disabled notifications. You can enable them in your browser settings.", variant: 'destructive' });
          setNotificationsEnabled(false); // Revert toggle if permission is denied
          await updateDoc(userDocRef, { notificationsEnabled: false });
        }
      } else {
         // Optional: Remove tokens when user disables notifications
         const userDoc = await getDoc(userDocRef);
         const tokens = userDoc.data()?.fcmTokens || [];
         if (tokens.length > 0) {
            await updateDoc(userDocRef, { fcmTokens: [] }); // Or remove specific token
         }
         toast({ title: "Notifications Disabled", description: "You will no longer receive push notifications on any device." });
      }
    } catch (error) {
        console.error('Error handling notification toggle:', error);
        toast({ title: "Error", description: "Could not update notification settings. Please try again.", variant: 'destructive' });
        setNotificationsEnabled(!enabled); // revert on error
    }
  };


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfileImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setImageUrlInput(''); // Clear URL if a file is chosen
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setImageUrlInput(url);
    setProfileImageFile(null); // Clear file if a URL is being used
    if (url) {
      setImagePreview(url);
    } else {
      setImagePreview(userData?.photoURL || null); // Revert to original if URL is cleared
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !auth.currentUser) return;
    
    setIsSubmitting(true);

    try {
      let finalPhotoURL = userData?.photoURL || '';

      if (profileImageFile) {
        const storageRef = ref(storage, `profile-pictures/${user.uid}`);
        const uploadResult = await uploadBytes(storageRef, profileImageFile);
        finalPhotoURL = await getDownloadURL(uploadResult.ref);
      } else if (imageUrlInput && imageUrlInput !== userData?.photoURL) {
        finalPhotoURL = imageUrlInput;
      }

      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        displayName: displayName,
        photoURL: finalPhotoURL,
        // notificationsEnabled state is handled by its own toggle function
      });

      await updateProfile(auth.currentUser, {
        displayName: displayName,
        photoURL: finalPhotoURL,
      });
      
      toast({
        title: 'Profile Updated',
        description: 'Your profile has been successfully updated.',
      });

      router.refresh();

    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Update Failed',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

    const getInitials = () => {
        if (displayName) {
            return displayName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        }
        if (user?.email) {
            return user.email.charAt(0).toUpperCase();
        }
        return 'U';
    }

  if (loading) {
    return (
        <div className="space-y-4">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-4 w-80" />
                </CardHeader>
                <CardContent className="space-y-6 flex flex-col items-center">
                    <Skeleton className="h-24 w-24 rounded-full" />
                    <div className="w-full space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                </CardContent>
                <CardFooter>
                    <Skeleton className="h-10 w-32" />
                </CardFooter>
            </Card>
        </div>
    );
  }

  if (!user) {
    return <div>Please log in to view your profile.</div>;
  }

  return (
    <div className="flex flex-col gap-8">
        <div>
            <h1 className="text-lg font-semibold md:text-2xl font-headline">
                {t('ProfilePage.title')}
            </h1>
            <p className="text-muted-foreground">
                {t('ProfilePage.description')}
            </p>
        </div>
        <Card>
            <form onSubmit={handleSubmit}>
                <CardHeader>
                    <CardTitle>Profile Details</CardTitle>
                    <CardDescription>Make changes to your profile here. Click save when you're done.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col items-center space-y-4">
                        <Avatar className="h-24 w-24">
                            <AvatarImage src={imagePreview || undefined} alt={displayName} />
                            <AvatarFallback className="text-3xl">{getInitials()}</AvatarFallback>
                        </Avatar>
                    </div>

                    <div className="space-y-4 rounded-md border p-4">
                         <div className="grid gap-2">
                            <Label>Update Profile Picture</Label>
                             <div className="space-y-2">
                                <div>
                                    <Label htmlFor="image-file" className="text-xs font-normal text-muted-foreground">Upload from computer</Label>
                                    <Input id="image-file" type="file" accept="image/*" onChange={handleFileChange} disabled={isSubmitting} />
                                </div>
                                <div className="relative">
                                    <div className="absolute inset-0 flex items-center">
                                        <span className="w-full border-t" />
                                    </div>
                                    <div className="relative flex justify-center text-xs uppercase">
                                        <span className="bg-card px-2 text-muted-foreground">Or</span>
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="image-url" className="text-xs font-normal text-muted-foreground">Paste image URL</Label>
                                    <Input id="image-url" type="url" placeholder="https://example.com/image.png" value={imageUrlInput} onChange={handleUrlChange} disabled={isSubmitting} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="displayName">Full Name</Label>
                        <Input
                            id="displayName"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            disabled={isSubmitting}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            value={user.email || ''}
                            disabled
                        />
                    </div>
                    <div className="space-y-2 rounded-md border p-4">
                         <div className="flex flex-row items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-base" htmlFor="notif-switch">Push Notifications</Label>
                                <p className="text-sm text-muted-foreground">
                                    Receive push notifications on this device.
                                </p>
                            </div>
                            <Switch
                                id="notif-switch"
                                checked={notificationsEnabled}
                                onCheckedChange={handleNotificationToggle}
                                disabled={isSubmitting}
                            />
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="border-t px-6 py-4">
                    <Button type="submit" disabled={isSubmitting}>
                         {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </CardFooter>
            </form>
        </Card>
    </div>
  );
}

    