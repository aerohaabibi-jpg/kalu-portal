import { getDeliveryFee } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/format";
import { saveDeliveryFee } from "@/app/actions";

export default async function AdminSettings({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const sp = await searchParams;
  const fee = await getDeliveryFee();
  return (
    <div className="max-w-md">
      <h2 className="serif text-2xl">Settings</h2>
      {!isSupabaseConfigured() && (
        <p className="mt-3 text-sm opacity-80">Supabase is not connected yet, so the delivery fee below is the built-in default. Connect Supabase (README Step 2) to save changes.</p>
      )}
      {sp.saved && <p className="mt-3 text-sm text-emerald-deep bg-emerald-deep/10 border border-emerald-deep/30 p-3">Saved.</p>}
      <form action={saveDeliveryFee} className="mt-5 bg-white border border-black/5 p-5 space-y-3">
        <div>
          <label className="label">Delivery fee (LKR) — charged on every order</label>
          <input name="delivery_fee_lkr" type="number" min={0} className="input" defaultValue={fee} />
        </div>
        <button className="btn btn-dark w-full" type="submit">Save Settings</button>
      </form>
      <p className="text-xs opacity-60 mt-4">
        Payment methods are fixed for this version: Cash on Delivery and Bank Transfer. A card payment gateway
        can be added later with a locally supported provider — see the README.
      </p>
    </div>
  );
}
