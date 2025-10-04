
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TermsOfServicePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1 container mx-auto py-12 px-4">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Terms of Service</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
             <p>Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

            <h2 className="font-headline text-xl text-foreground pt-4">1. Agreement to Terms</h2>
            <p>
              By using our services, you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not use our services.
            </p>

            <h2 className="font-headline text-xl text-foreground pt-4">2. Description of Service</h2>
            <p>
              BlessedHouse provides a platform for users to list, discover, and book accommodations. We are not a party to any rental agreement between users.
            </p>

            <h2 className="font-headline text-xl text-foreground pt-4">3. User Accounts</h2>
            <p>
              You must create an account to use certain features of our service. You are responsible for maintaining the confidentiality of your account password and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.
            </p>
            
            <h2 className="font-headline text-xl text-foreground pt-4">4. User Conduct</h2>
            <p>
              You agree not to use the service for any unlawful purpose or in any way that could harm our service or general business. You agree not to post any content that is defamatory, obscene, or abusive.
            </p>

             <h2 className="font-headline text-xl text-foreground pt-4">5. Bookings and Payments</h2>
            <p>
              When you book a property, you agree to pay all charges for your booking, including the listing price, applicable fees, and any other items identified during checkout. You also agree that BlessedHouse may charge your payment method for any damage claims.
            </p>
            
            <h2 className="font-headline text-xl text-foreground pt-4">6. Cancellations and Refunds</h2>
            <p>
              Cancellation and refund policies are determined by the host of each listing. Please review the specific cancellation policy for the listing you are interested in.
            </p>

            <h2 className="font-headline text-xl text-foreground pt-4">7. Disclaimers</h2>
            <p>
              The service is provided "as is" without any warranties of any kind. We do not guarantee the accuracy or completeness of any information on our service.
            </p>

            <h2 className="font-headline text-xl text-foreground pt-4">8. Limitation of Liability</h2>
            <p>
              To the fullest extent permitted by law, BlessedHouse shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues.
            </p>
            
            <h2 className="font-headline text-xl text-foreground pt-4">9. Governing Law</h2>
            <p>
              These terms shall be governed by the laws of Rwanda without regard to its conflict of law provisions.
            </p>

            <h2 className="font-headline text-xl text-foreground pt-4">10. Changes to Terms</h2>
            <p>
                We may modify these terms at any time. We will provide notice of changes by posting the new terms on our site. Your continued use of the service after any such change constitutes your acceptance of the new terms.
            </p>

            <h2 className="font-headline text-xl text-foreground pt-4">11. Contact Us</h2>
            <p>
              If you have any questions about these Terms, please contact us via our contact page.
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}
