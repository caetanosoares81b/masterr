import React from "react";
import { Button, Popconfirm, Dropdown, MenuProps } from "antd";
import { FilePdfFilled, SaveOutlined, EditOutlined, CloseOutlined, PrinterOutlined, DownOutlined } from "@ant-design/icons";

interface PermissionButtonsProps {
  permissionCreate: boolean;
  permissionEdit: boolean;
  permissionView: boolean;
  editingClient: any;
  language: string;
  loading?: boolean;
  onNew: () => void;
  onSaveOrUpdate: () => void;
  onDelete: () => void;
  onPrintMenu: MenuProps['items'];
}

const PermissionButtons: React.FC<PermissionButtonsProps> = ({
  permissionCreate,
  permissionEdit,
  permissionView,
  editingClient,
  language,
  loading = false,
  onNew,
  onSaveOrUpdate,
  onDelete,
  onPrintMenu,
}) => {
  let disableNew = true;
  let disableUpdate = true;
  let disableCancel = true;
  let disablePrint = true;

  if (permissionCreate && permissionEdit && permissionView) {
    disableNew = false;
    disableUpdate = false;
    disableCancel = false;
    disablePrint = false;
  } else if (permissionCreate) {
    disableNew = false;
    disableUpdate = true;
    disableCancel = false;
    disablePrint = false;
  } else if (permissionEdit) {
    disableNew = true;
    disableUpdate = false;
    disableCancel = true;
    disablePrint = true;
  } else if (permissionView) {
    disableNew = true;
    disableUpdate = true;
    disableCancel = true;
    disablePrint = true;
  }

  return (
    <>
      <Button type="primary" icon={<FilePdfFilled />} disabled={disableNew} onClick={onNew}>
        <div className="hidden md:block">{language === "pt" ? "Novo" : "New"}</div>
      </Button>

      <Button type="primary" icon={editingClient ? <EditOutlined /> : <SaveOutlined />} loading={loading} disabled={disableUpdate} onClick={onSaveOrUpdate}>
        <div className="hidden md:block">
          {editingClient ? (language === "pt" ? "Atualizar" : "Update") : (language === "pt" ? "Guardar" : "Save")}
        </div>
      </Button>

      <Popconfirm
        title={language === "pt" ? "Tem certeza que deseja excluir este cliente?" : "Are you sure you want to delete this client?"}
        onConfirm={onDelete}
        okText={language === "pt" ? "Sim" : "Yes"}
        cancelText={language === "pt" ? "Não" : "No"}
      >
        <Button type="primary" icon={<CloseOutlined />} disabled={disableCancel || !editingClient}>
          <div className="hidden md:block">{language === "pt" ? "Anular" : "Cancel"}</div>
        </Button>
      </Popconfirm>

      <Dropdown menu={{ items: onPrintMenu }} trigger={["click"]}>
        <Button type="primary" disabled={disablePrint} icon={<PrinterOutlined />}>
          <div className=" hidden md:block">{language === "pt" ? "Imprimir" : "Print"}</div> <DownOutlined />
        </Button>
      </Dropdown>
    </>
  );
};

export default PermissionButtons;