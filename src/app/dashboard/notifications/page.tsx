"use client";

import { useState, useEffect } from 'react';
import { useUser } from '@/hooks/use-user';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, limit, getDocs, where } from 'firebase/firestore';
import { Loader2, BellRing, Send, Info, BookCheck } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


interface Notification {
  id: string;
  title: string;
  message: string;
  createdAt: { toDate: () => Date };
  type?: 'booking_request' | 'broadcast';
  target?: 'admin' | 'all';
}

export default function NotificationsPage() {
  const { userData, loading: userLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sendAsEmail, setSendAsEmail] = useState(false);
  const [recentNotifications, setRecentNotifications] = useState<Notification[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(true);

  useEffect(() => {
    if (!userLoading && (!userData || userData.role !== 'admin')) {
      router.push('/dashboard');
    }
  }, [userData, userLoading, router]);

  useEffect(() => {
    if (userData?.role === 'admin') {
      const q = query(
        collection(db, 'notifications'), 
        where('target', 'in', ['admin', 'all']),
        orderBy('createdAt', 'desc'), 
        limit(10)
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const notifs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification));
        setRecentNotifications(notifs);
        setLoadingNotifications(false);
      });
      return () => unsubscribe();
    }
  }, [userData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) {
      toast({
        title: "Missing Fields",
        description: "Please provide a title and a message.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "notifications"), {
        title,
        message,
        target: 'all', // Manually sent notifications are for everyone
        type: 'broadcast',
        createdAt: serverTimestamp(),
      });

      let emailToastDescription = "The notification has been sent to all users.";

      if (sendAsEmail) {
        const usersSnapshot = await getDocs(collection(db, "users"));
        const userEmails = usersSnapshot.docs.map(doc => doc.data().email).filter(email => !!email);

        const emailPromises = userEmails.map(email => 
            addDoc(collection(db, "mail"), {
                to: [email],
                message: {
                    subject: title,
                    html: `<p>${message.replace(/\n/g, '<br>')}</p>`,
                },
            })
        );
        
        await Promise.all(emailPromises);
        emailToastDescription += ` And ${userEmails.length} emails are being queued.`;
      }


      toast({
        title: "Notification Sent!",
        description: emailToastDescription,
      });

      setTitle('');
      setMessage('');
      setSendAsEmail(false);
    } catch (error) {
      console.error("Error sending notification:", error);
      toast({
        title: "Error",
        description: "Could not send the notification. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderMessageWithLinks = (text: string) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    
    return text.split(urlRegex).map((part, i) => {
      if (part.match(urlRegex)) {
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline hover:text-primary/80"
            onClick={(e) => e.stopPropagation()}
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  if (userLoading || !userData || userData.role !== 'admin') {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-lg font-semibold md:text-2xl font-headline">{t('NotificationsPage.sendTitle')}</h1>
          <p className="text-muted-foreground">{t('NotificationsPage.sendDescription')}</p>
        </div>
        <Card>
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle>New Broadcast</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. System Maintenance" required disabled={isSubmitting} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Details about the notification, including any links like https://example.com" required disabled={isSubmitting} className="min-h-[120px]" />
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Switch id="send-email-switch" checked={sendAsEmail} onCheckedChange={setSendAsEmail} disabled={isSubmitting}/>
                <Label htmlFor="send-email-switch">Send as Email to all users</Label>
              </div>
              {sendAsEmail && (
                  <Alert>
                      <Info className="h-4 w-4" />
                      <AlertTitle>Heads Up!</AlertTitle>
                      <AlertDescription>
                          This feature requires the "Trigger Email" Firebase Extension to be installed and configured on your project to work. This will create a document in your 'mail' collection for each user.
                      </AlertDescription>
                  </Alert>
              )}
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Send to All Users
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>

      <div className="flex flex-col gap-6">
        <div>
          <h2 className="text-lg font-semibold md:text-2xl font-headline">{t('NotificationsPage.recentTitle')}</h2>
          <p className="text-muted-foreground">{t('NotificationsPage.recentDescription')}</p>
        </div>
        <Card>
          <CardContent className="p-6">
            {loadingNotifications ? (
              <Skeleton className="h-64 w-full" />
            ) : recentNotifications.length > 0 ? (
              <div className="space-y-6">
                {recentNotifications.map(notif => (
                  <div key={notif.id} className="flex items-start gap-4">
                    <div className="bg-primary/10 p-2 rounded-full mt-1">
                      {notif.type === 'booking_request' ? <BookCheck className="h-5 w-5 text-primary" /> : <BellRing className="h-5 w-5 text-primary" />}
                    </div>
                    <div>
                      <p className="font-semibold">{notif.title}</p>
                      <div className="text-sm text-muted-foreground whitespace-pre-wrap">{renderMessageWithLinks(notif.message)}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {notif.createdAt && typeof notif.createdAt.toDate === 'function' 
                            ? format(notif.createdAt.toDate(), 'PPpp') 
                            : 'Date unknown'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-10">No notifications found.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
