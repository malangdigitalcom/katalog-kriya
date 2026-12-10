import { keluar } from "../app/admin/actions";
import NavAdminKlien from "./NavAdminKlien";

export default function NavAdmin() {
  return <NavAdminKlien aksiKeluar={keluar} />;
}
