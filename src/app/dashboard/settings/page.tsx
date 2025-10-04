
"use client"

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
import { db } from "@/lib/firebase"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { KeyRound, Banknote, Loader2 } from 'lucide-react'
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

export default function SettingsPage() {
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const { t } = useTranslation();

    // Secret Code State
    const [secretCode, setSecretCode] = useState("");
    const [newSecretCode, setNewSecretCode] = useState("");

    // Payment State
    const [momoName, setMomoName] = useState("");
    const [momoNumber, setMomoNumber] = useState("");
    const [bankName, setBankName] = useState("");
    const [bankAccount, setBankAccount] = useState("");

    useEffect(() => {
        const fetchSettings = async () => {
            setLoading(true);
            const settingsRef = doc(db, "settings", "appConfig");
            const docSnap = await getDoc(settingsRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                setSecretCode(data.secretCode || "");
                setMomoName(data.paymentMethods?.momo?.name || "");
                setMomoNumber(data.paymentMethods?.momo?.number || "");
                setBankName(data.paymentMethods?.bank?.name || "");
                setBankAccount(data.paymentMethods?.bank?.account || "");
            }
            setLoading(false);
        };
        fetchSettings();
    }, []);

    const handleSaveChanges = async () => {
        setIsSaving(true);
        try {
            const settingsRef = doc(db, "settings", "appConfig");
            await setDoc(settingsRef, {
                secretCode: newSecretCode || secretCode, // Persist old if new is empty
                paymentMethods: {
                    momo: {
                        name: momoName,
                        number: momoNumber,
                    },
                    bank: {
                        name: bankName,
                        account: bankAccount,
                    }
                }
            }, { merge: true });

            if (newSecretCode) {
                setSecretCode(newSecretCode);
                setNewSecretCode("");
            }

            toast({
                title: "Settings Saved!",
                description: "Your application settings have been updated.",
            });
        } catch (error) {
            console.error("Error saving settings: ", error);
            toast({
                title: "Error",
                description: "Could not save settings. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsSaving(false);
        }
    };


  return (
    <div className="flex flex-col gap-8">
      <div>
          <h1 className="text-lg font-semibold md:text-2xl font-headline">
              {t('SettingsPage.title')}
          </h1>
          <p className="text-muted-foreground">
              {t('SettingsPage.description')}
          </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-full">
                    <KeyRound className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <CardTitle className="font-headline">Admin Secret Code</CardTitle>
                    <CardDescription>
                      Change the secret code used for new admin registrations.
                    </CardDescription>
                </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="current-secret">Current Secret Code</Label>
                <Input id="current-secret" type="password" value={secretCode} disabled />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-secret">New Secret Code</Label>
                <Input id="new-secret" type="password" value={newSecretCode} onChange={(e) => setNewSecretCode(e.target.value)} placeholder="Leave blank to keep current"/>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
             <div className="flex items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-full">
                    <Banknote className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <CardTitle className="font-headline">Payment Methods</CardTitle>
                    <CardDescription>
                    Set the payment methods for your customers to use.
                    </CardDescription>
                </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="momo-name">MOMO Account Name</Label>
                <Input id="momo-name" value={momoName} onChange={(e) => setMomoName(e.target.value)} placeholder="e.g. John Doe" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="momo-number">MOMO Number</Label>
                <Input id="momo-number" type="tel" value={momoNumber} onChange={(e) => setMomoNumber(e.target.value)} placeholder="e.g. 250788123456" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bank-name">Bank Name</Label>
                <Input id="bank-name" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="e.g. Bank of Kigali" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bank-account">Bank Account Number</Label>
                <Input id="bank-account" value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} placeholder="e.g. 100012345678" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
            <Button onClick={handleSaveChanges} disabled={isSaving || loading}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save All Settings
            </Button>
        </div>
      </div>
    </div>
  )
}
