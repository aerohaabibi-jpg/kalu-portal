import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/format";
import { signOut } from "@/app/actions";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let email: string | null = null;
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    email = data.user?.email ?? null;
  }
  return (
    <div className="py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-charcoal/15 pb-4">
        <div>
          <p className="serif text-2xl">KALU — Owner Admin</p>
          <p className="text-xs opacity-70">{email ? `Signed in as ${email}` : "Private area — only for the shop owner."}</p>
        </div>
        <nav className="flex flex-wrap gap-2 text-xs uppercase tracking-wider">
          <Link className="btn btn-outline !py-2 !px-3" href="/admin">Overview</Link>
          <Link className="btn btn-outline !py-2 !px-3" href="/admin/products">Products</Link>
          <Link className="btn btn-outline !py-2 !px-3" href="/admin/collections">Collections</Link>
          <Link className="btn btn-outline !py-2 !px-3" href="/admin/orders">Orders</Link>
          <Link className="btn btn-outline !py-2 !px-3" href="/admin/customizations">Customizations</Link>
          <Link className="btn btn-outline !py-2 !px-3" href="/admin/settings">Settings</Link>
          {email && (
            <form action={signOut}><button className="btn btn-dark !py-2 !px-3" type="submit">Sign out</button></form>
          )}
        </nav>
      </div>
      <div className="pt-6">{children}</div>
    </div>
  );
}
