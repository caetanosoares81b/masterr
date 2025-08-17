"use client"

import AdminLayout from "@/components/admin/dashbord/adminDashboard";
import BackupRestauracao from "./components/BackupRestauracao";

const BackupPage = () => {
  return (
    <AdminLayout>
      <h1>Cópia de Segurança e Restauração</h1>
      <BackupRestauracao />
    </AdminLayout>
  );
};

export default BackupPage;
