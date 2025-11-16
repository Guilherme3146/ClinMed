import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./_components/app-sidebar";
import WithAuthentication from "@/hocs/with-authentication";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <WithAuthentication>
      <SidebarProvider>
        <AppSidebar />
        <main className="w-full">
          <SidebarTrigger />
          {children}
        </main>
      </SidebarProvider>
    </WithAuthentication>
  );
}
