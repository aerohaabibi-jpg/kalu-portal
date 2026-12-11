import { getProducts } from "@/lib/data";
import CustomizeForm from "@/components/CustomizeForm";

export default async function CustomizePage({ searchParams }: { searchParams: Promise<{ focus?: string }> }) {
  const { focus } = await searchParams;
  const products = await getProducts();
  const menFirst = [...products].sort((a, b) => (a.gender === "men" ? 0 : 1) - (b.gender === "men" ? 0 : 1));
  return <CustomizeForm products={menFirst} focus={focus} />;
}
