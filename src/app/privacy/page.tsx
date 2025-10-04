
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PrivacyPolicyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1 container mx-auto py-12 px-4">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Privacy Policy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

            <h2 className="font-headline text-xl text-foreground pt-4">1. Introduction</h2>
            <p>
              Welcome to BlessedHouse. We are committed to protecting your personal information and your right to privacy. If you have any questions or concerns about this privacy notice, or our practices with regards to your personal information, please contact us.
            </p>

            <h2 className="font-headline text-xl text-foreground pt-4">2. Information We Collect</h2>
            <p>
              We collect personal information that you voluntarily provide to us when you register on the website, express an interest in obtaining information about us or our products and services, when you participate in activities on the website or otherwise when you contact us.
            </p>
            <p>
              The personal information that we collect depends on the context of your interactions with us and the website, the choices you make and the products and features you use. The personal information we collect may include the following: name, email address, phone number, and payment information.
            </p>

            <h2 className="font-headline text-xl text-foreground pt-4">3. How We Use Your Information</h2>
            <p>
              We use personal information collected via our website for a variety of business purposes described below. We process your personal information for these purposes in reliance on our legitimate business interests, in order to enter into or perform a contract with you, with your consent, and/or for compliance with our legal obligations.
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>To facilitate account creation and logon process.</li>
              <li>To post testimonials.</li>
              <li>Request feedback.</li>
              <li>To enable user-to-user communications.</li>
              <li>To manage user accounts.</li>
              <li>To send administrative information to you.</li>
            </ul>

            <h2 className="font-headline text-xl text-foreground pt-4">4. Will Your Information Be Shared With Anyone?</h2>
            <p>
              We only share information with your consent, to comply with laws, to provide you with services, to protect your rights, or to fulfill business obligations.
            </p>
            
            <h2 className="font-headline text-xl text-foreground pt-4">5. How Long Do We Keep Your Information?</h2>
            <p>
              We keep your information for as long as necessary to fulfill the purposes outlined in this privacy notice unless otherwise required by law.
            </p>

            <h2 className="font-headline text-xl text-foreground pt-4">6. How Do We Keep Your Information Safe?</h2>
            <p>
                We have implemented appropriate technical and organizational security measures designed to protect the security of any personal information we process.
            </p>

            <h2 className="font-headline text-xl text-foreground pt-4">7. Do We Collect Information From Minors?</h2>
            <p>
              We do not knowingly solicit data from or market to children under 18 years of age.
            </p>
            
            <h2 className="font-headline text-xl text-foreground pt-4">8. What Are Your Privacy Rights?</h2>
            <p>
                In some regions, you have certain rights under applicable data protection laws. These may include the right (i) to request access and obtain a copy of your personal information, (ii) to request rectification or erasure; (iii) to restrict the processing of your personal information; and (iv) if applicable, to data portability.
            </p>
            
            <h2 className="font-headline text-xl text-foreground pt-4">9. Do We Make Updates to This Notice?</h2>
            <p>
                Yes, we will update this notice as necessary to stay compliant with relevant laws. The updated version will be indicated by an updated "Revised" date and the updated version will be effective as soon as it is accessible.
            </p>

            <h2 className="font-headline text-xl text-foreground pt-4">10. How Can You Contact Us About This Notice?</h2>
            <p>
                If you have questions or comments about this notice, you may email us through our contact page.
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}
