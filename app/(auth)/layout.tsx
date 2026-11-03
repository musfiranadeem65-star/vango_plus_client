import { AuthBrandingPanel } from "@/components/auth/AuthBrandingPanel";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { VanGoLogo } from "@/components/auth/VanGoLogo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <GuestGuard>
      <div className="flex min-h-screen bg-primary-dark">
        <AuthBrandingPanel />

        <div className="flex flex-1 flex-col items-center justify-center bg-white px-4 py-10 sm:px-8">
          <div className="mb-8 lg:hidden">
            <div className="rounded-2xl bg-gradient-to-r from-primary-dark to-primary p-6 text-center">
              <VanGoLogo compact />
              <p className="mt-2 text-sm text-white/80">Safe Rides, Happy Parents</p>
            </div>
          </div>

          {children}
        </div>
      </div>
    </GuestGuard>
  );
}
