"use client"
import { Upload, Button, message } from "antd";
import { UploadOutlined, DownloadOutlined } from "@ant-design/icons";
import { UploadFile } from "antd/es/upload/interface";

const BackupRestauracao = () => {
  const handleBackupDownload = () => {
    // Lógica para fazer o download do backup
    message.success("Cópia de segurança baixada com sucesso!");
    // Simulação de download
    const url = "URL_DO_BACKUP"; // Coloque a URL correta para o backup
    window.open(url, "_blank");
  };

  const handleRestoreUpload = (file: UploadFile) => {
    // Lógica para restaurar a cópia de segurança
    message.success("Cópia de segurança restaurada com sucesso!");
    return false; // Evitar upload automático
  };

  const handleDownloadModelo = (tipo: string) => {
    // Lógica para baixar o modelo de importação
    message.success(`Modelo de importação de ${tipo} baixado com sucesso!`);
    // Simulação de download
    const url = `URL_DO_MODELO_${tipo.toUpperCase()}`; // Coloque a URL correta para cada modelo
    window.open(url, "_blank");
  };

  return (
    <div>
      <h2>Cópia de Segurança</h2>
      <Button type="primary" icon={<DownloadOutlined />} onClick={handleBackupDownload} style={{ marginBottom: 20 }}>
        Baixar Cópia de Segurança
      </Button>

      <h2>Restauração de Cópia de Segurança</h2>
      <Upload beforeUpload={handleRestoreUpload} multiple={false}>
        <Button icon={<UploadOutlined />}>Restaurar Cópia de Segurança</Button>
      </Upload>

      <h2 style={{ marginTop: 40 }}>Modelos de Importação</h2>
      <div style={{ marginBottom: "10px" }}>
        <Button icon={<DownloadOutlined />} onClick={() => handleDownloadModelo("artigo")}>
          Baixar modelo de importação de artigo
        </Button>
      </div>
      <div style={{ marginBottom: "10px" }}>
        <Button icon={<DownloadOutlined />} onClick={() => handleDownloadModelo("estoque")}>
          Baixar modelo de importação de estoque
        </Button>
      </div>
      <div style={{ marginBottom: "10px" }}>
        <Button icon={<DownloadOutlined />} onClick={() => handleDownloadModelo("cliente")}>
          Baixar modelo de importação de cliente
        </Button>
      </div>
      <div style={{ marginBottom: "10px" }}>
        <Button icon={<DownloadOutlined />} onClick={() => handleDownloadModelo("fornecedor")}>
          Baixar modelo de importação de fornecedor
        </Button>
      </div>
    </div>
  );
};

export default BackupRestauracao;
