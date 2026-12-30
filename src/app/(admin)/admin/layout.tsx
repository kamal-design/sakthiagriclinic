import { getServerSession, isStaffRole } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session || !isStaffRole(session.role)) {
    return <>{children}</>;
  }
  return <AdminShell session={session}>{children}</AdminShell>;
}
