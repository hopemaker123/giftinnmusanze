
import Link from "next/link";
import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 via-background to-secondary" />
        <div className="absolute top-4 left-4">
            <Link href="/" className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition-colors">
                <Image src="https://i.ibb.co/v4zdyJrh/bland.png" alt="Gift Inn Logo Light" width={90} height={90} className="dark:hidden" />
                <Image src="https://i.ibb.co/nNNK7cq4/older-removebg-preview.png" alt="Gift Inn Logo Dark" width={90} height={90} className="hidden dark:block" />
                 <span className="font-bold font-headline inline-block text-lg">
                   Gift Inn
                </span>
            </Link>
        </div>
      {children}
    </div>
  )
}
