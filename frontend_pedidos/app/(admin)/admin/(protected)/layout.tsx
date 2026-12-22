import { AdminNav } from '@/components/admin/AdminNav';
import { AdminSessionProvider } from '@/components/admin/AdminSessionProvider';
import { NewOrderAlert } from '@/components/admin/NewOrderAlert';
import { requireAdminSession } from '@/lib/admin-session';

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session } = await requireAdminSession();

  return (
    <AdminSessionProvider session={session}>
      <AdminNav />
      <NewOrderAlert />
      <div className="pb-16 md:pb-0">{children}</div>
    </AdminSessionProvider>
  );
}
