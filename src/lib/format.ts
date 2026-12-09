export const LKR = (n: number) => "LKR " + n.toLocaleString("en-LK");

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/** Sri Lankan mobile/landline: 07X XXX XXXX or +94 7X ... — light validation only. */
export function validSriLankanPhone(raw: string) {
  const d = raw.replace(/[\s-]/g, "");
  return /^(\+94|0)7\d{8}$/.test(d) || /^(\+94|0)\d{9}$/.test(d);
}

export function makeOrderCode() {
  const part = () =>
    Math.random().toString(36).slice(2, 6).toUpperCase().replace(/[^A-Z0-9]/g, "K");
  return `KALU-${part()}${Math.floor(Math.random() * 90 + 10)}`;
}
