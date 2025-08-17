import React, { useState } from "react";
import { Modal, Space, Input, Button, Typography, Alert, message } from "antd";

const { Text } = Typography;

interface ChangePasswordModalProps {
  visible: boolean;
  onCancel: () => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  visible,
  onCancel,
}) => {
  const URL_BASE = process.env.NEXT_PUBLIC_URL_BASE;
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const validatePassword = (password: string): string | null => {
    if (password.length < 8) {
      return "A senha deve ter pelo menos 8 caracteres.";
    }
    if (!/[A-Z]/.test(password)) {
      return "A senha deve conter pelo menos uma letra maiúscula.";
    }
    if (!/[0-9]/.test(password)) {
      return "A senha deve conter pelo menos um número.";
    }
    return null;
  };

  const handlePasswordChange = async () => {
    try {
      if (!oldPassword || !newPassword || !confirmPassword) {
        setErrorMessage("Todos os campos são obrigatórios.");
        return;
      }

      const passwordError = validatePassword(newPassword);
      if (passwordError) {
        setErrorMessage(passwordError);
        return;
      }

      if (newPassword !== confirmPassword) {
        setErrorMessage("As senhas não coincidem.");
        return;
      }

      setErrorMessage("");
      setLoading(true);

      const token = localStorage.getItem("user");
      if (!token) {
        throw new Error("Sessão expirada. Por favor, faça login novamente.");
      }

      let userId: string;
      try {
        const decodedToken = JSON.parse(atob(token.split(".")[1]));
        userId = decodedToken.id;
      } catch (e) {
        throw new Error("Token inválido. Por favor, faça login novamente.");
      }

      const response = await fetch(`${URL_BASE}/changepassword`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, oldPassword, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao alterar a senha.");
      }

      if (data.success) {
        message.success(data.message || "Senha alterada com sucesso!");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setErrorMessage("");
        onCancel();
      } else {
        throw new Error(data.message || "Erro ao alterar a senha.");
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Ocorreu um erro ao alterar a senha."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={<Text strong style={{ fontSize: 18 }}>Alterar Senha</Text>}
      open={visible}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel} disabled={loading}>
          Cancelar
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handlePasswordChange}
        >
          Alterar
        </Button>,
      ]}
    >
      <Space direction="vertical" style={{ width: "100%" }} size="large">
        {errorMessage && (
          <Alert
            message={errorMessage}
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        <div>
          <Text strong>Senha Antiga</Text>
          <Input.Password
            placeholder="Digite a senha antiga"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
          />
        </div>

        <div>
          <Text strong>Nova Senha</Text>
          <Input.Password
            placeholder="Digite a nova senha"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>

        <div>
          <Text strong>Confirmar Nova Senha</Text>
          <Input.Password
            placeholder="Confirme a nova senha"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
      </Space>
    </Modal>
  );
};

export default ChangePasswordModal;