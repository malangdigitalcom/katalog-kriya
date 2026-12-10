import { ambilToko } from "../lib/toko-server";
import HeaderNav from "./HeaderNav";

export default async function Header() {
  const toko = await ambilToko();
  return <HeaderNav nama={toko.nama} />;
}
