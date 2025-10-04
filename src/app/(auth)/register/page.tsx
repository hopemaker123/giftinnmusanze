"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { auth, db } from "@/lib/firebase"
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth"
import { doc, setDoc, serverTimestamp, getDoc } from "firebase/firestore"
import { UserPlus, Loader2, KeyRound } from "lucide-react"

export default function RegisterPage() {
  const { toast } = useToast()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    const email = (event.currentTarget.elements.namedItem("email") as HTMLInputElement).value;
    const password = (event.currentTarget.elements.namedItem("password") as HTMLInputElement).value;
    const displayName = (event.currentTarget.elements.namedItem("displayName") as HTMLInputElement).value;
    const secretCode = (event.currentTarget.elements.namedItem("secretCode") as HTMLInputElement).value;

    try {
      // Verify secret code for admin registration
      const settingsRef = doc(db, "settings", "appConfig");
      const docSnap = await getDoc(settingsRef);
      const appSecretCode = docSnap.exists() ? docSnap.data().secretCode : 'giftinn2025';

      if (secretCode !== appSecretCode) {
        toast({
          title: "Registration Failed",
          description: "The secret code is incorrect. Please contact an administrator.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update Firebase Auth profile
      await updateProfile(user, { displayName });

      // Create a user document in Firestore to store role and other details
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: displayName,
        photoURL: '',
        role: 'admin', // Registration is admin-only
        notificationsEnabled: true, // Default to enabled
        createdAt: serverTimestamp(),
      });

      toast({
        title: "Admin Account Created!",
        description: "You have successfully registered. Please log in.",
      });
      router.push("/login");
    } catch (error: any) {
      console.error("Registration error:", error);
      toast({
        title: "Registration Failed",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-sm shadow-xl bg-card/80 backdrop-blur-sm animate-zoom-in">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Create Admin Account</CardTitle>
        <CardDescription>
          This form is for authorized administrators only. A valid secret code is required.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="displayName">Full Name</Label>
            <Input id="displayName" name="displayName" type="text" placeholder="John Doe" required disabled={isSubmitting} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="m@example.com" required disabled={isSubmitting} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" required disabled={isSubmitting} />
          </div>
           <div className="grid gap-2">
            <Label htmlFor="secretCode">Admin Secret Code</Label>
            <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="secretCode" name="secretCode" type="password" required disabled={isSubmitting} className="pl-10"/>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
             {isSubmitting ? (
              <Loader2 className="animate-spin mr-2" />
            ) : (
              <UserPlus className="mr-2 h-4 w-4" />
            )}
            Create Admin Account
          </Button>
           <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="underline hover:text-primary">
              Sign in
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  )
}
