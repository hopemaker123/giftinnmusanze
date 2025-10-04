"use client";

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { ToastActionElement } from '@/components/ui/toast';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: Array<string>;
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed',
    platform: string
  }>;
  prompt(): Promise<void>;
}

export function InstallAppButton() {
  const { toast } = useToast();

  useEffect(() => {
    let toastId: string | undefined;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;

      const handleInstallClick = () => {
        promptEvent.prompt();
        promptEvent.userChoice.then(() => {
          if (toastId) {
            toast.dismiss(toastId);
          }
          // The prompt can only be used once, so we don't need to listen anymore for this session
          window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        });
      };
      
      if (window.matchMedia('(display-mode: standalone)').matches) {
          return;
      }
      
      const { id } = toast({
        title: "Install GiftInn Homes!",
        description: "Get a native app experience for faster access.",
        duration: 30000, // 30 seconds
        action: (
          <Button onClick={handleInstallClick}>
            <Download className="mr-2 h-4 w-4" />
            Install
          </Button>
        ) as ToastActionElement,
      });
      toastId = id;
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      if (toastId) {
        toast.dismiss(toastId);
      }
    };
  }, [toast]);

  // This component does not render any visible elements itself
  return null;
}
