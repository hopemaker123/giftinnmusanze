
"use client";

import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useUser } from '@/hooks/use-user';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { MailOpen, Mail } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { useTranslation } from 'react-i18next';

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: { toDate: () => Date };
  read: boolean;
}

export default function MessagesPage() {
  const { userData, loading: userLoading } = useUser();
  const router = useRouter();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    if (!userLoading && (!userData || userData.role !== 'admin')) {
      router.push('/dashboard');
    }
  }, [userData, userLoading, router]);

  useEffect(() => {
    if (userData?.role === 'admin') {
      const q = query(collection(db, 'contacts'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const msgs = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        } as ContactMessage));
        setMessages(msgs);
        setLoading(false);
      });
      return () => unsubscribe();
    }
  }, [userData]);
  
  const markAsRead = async (id: string) => {
    const messageRef = doc(db, "contacts", id);
    await updateDoc(messageRef, {
      read: true
    });
  }

  if (loading || userLoading || !userData || userData.role !== 'admin') {
    return (
        <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-72 mb-6" />
            <Card>
                <CardContent className="p-6">
                    <Skeleton className="h-96 w-full" />
                </CardContent>
            </Card>
        </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-lg font-semibold md:text-2xl font-headline">{t('MessagesPage.title')}</h1>
        <p className="text-muted-foreground">{t('MessagesPage.description')}</p>
      </div>
      <Card>
        <CardContent className="p-0">
          <Accordion type="single" collapsible className="w-full">
            {messages.length > 0 ? messages.map((msg, index) => (
                <AccordionItem value={`item-${index}`} key={msg.id}>
                    <AccordionTrigger 
                        className={`px-6 py-4 hover:bg-muted/50 ${!msg.read ? 'font-bold' : ''}`}
                        onClick={() => { if (!msg.read) markAsRead(msg.id); }}
                    >
                        <span className="flex items-center gap-4 w-full">
                            <span>
                                {msg.read ? <MailOpen className="h-5 w-5 text-muted-foreground" /> : <Mail className="h-5 w-5 text-primary" />}
                            </span>
                            <span className="truncate w-1/4">{msg.name}</span>
                            <span className="truncate w-1/3 text-muted-foreground">{msg.email}</span>
                            <span className="ml-auto text-xs text-muted-foreground whitespace-nowrap">
                                {msg.createdAt && typeof msg.createdAt.toDate === 'function' 
                                    ? formatDistanceToNow(msg.createdAt.toDate(), { addSuffix: true }) 
                                    : 'Date unknown'}
                            </span>
                        </span>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-6 pt-0">
                        <p className="text-sm text-foreground bg-muted/30 p-4 rounded-md border">{msg.message}</p>
                    </AccordionContent>
                </AccordionItem>
            )) : (
                <div className="text-center p-12 text-muted-foreground">No messages yet.</div>
            )}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
