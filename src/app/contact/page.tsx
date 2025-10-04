"use client"

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { SiteHeader } from '@/components/site-header';
import { useToast } from "@/hooks/use-toast";
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Loader2, Send } from 'lucide-react';
import { useUser } from '@/hooks/use-user';
import { SiteFooter } from '@/components/site-footer';

export default function ContactPage() {
    const { toast } = useToast();
    const { user, userData } = useUser();
    const [name, setName] = useState(userData?.displayName || '');
    const [email, setEmail] = useState(user?.email || '');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !message) {
            toast({
                title: "Missing Fields",
                description: "Please fill out all fields.",
                variant: "destructive",
            });
            return;
        }

        setIsSubmitting(true);
        try {
            await addDoc(collection(db, "contacts"), {
                name,
                email,
                message,
                createdAt: serverTimestamp(),
                read: false,
            });

            toast({
                title: "Message Sent!",
                description: "Thank you for contacting us. We'll get back to you shortly.",
            });
            setMessage('');

        } catch (error) {
            console.error("Error sending message:", error);
            toast({
                title: "Error",
                description: "Could not send your message. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen">
            <SiteHeader />
            <main className="flex-1 container mx-auto py-12 px-4 flex items-center justify-center">
                 <Card className="w-full max-w-2xl shadow-lg">
                    <CardHeader>
                        <CardTitle className="font-headline text-3xl">Contact Us</CardTitle>
                        <CardDescription>
                            Have a question or feedback? Fill out the form below and we'll get in touch.
                        </CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Full Name</Label>
                                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" required disabled={isSubmitting} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="m@example.com" required disabled={isSubmitting} />
                                </div>
                            </div>
                             <div className="grid gap-2">
                                <Label htmlFor="message">Message</Label>
                                <Textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Your message here..." required disabled={isSubmitting} className="min-h-[150px]" />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto">
                                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                                Send Message
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </main>
            <SiteFooter />
        </div>
    );
}
