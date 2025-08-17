import AdminLayout from "@/components/admin/dashbord/adminDashboard";
import FerramentasImportacao from "./components/form";


const FerramentasPage = () => {
  return (
    <AdminLayout>
      <h1>Ferramentas de Importação</h1>
      <FerramentasImportacao />
    </AdminLayout>
  );
};

export default FerramentasPage;
