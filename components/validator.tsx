import React from 'react';

interface Permissions {
  create?: boolean;
  edit?: boolean;
  view?: boolean;
}

interface PermissionValidatorProps {
  permissions: Permissions;
  children: (permissions: {
    disableNew: boolean;
    disableSave: boolean;
    disableUpdate: boolean;
    disableCancel: boolean;
    disablePrint: boolean;
  }) => React.ReactNode;
}

const PermissionValidator: React.FC<PermissionValidatorProps> = ({ permissions, children }) => {
  const { create, edit, view } = permissions;

  let disableNew = true;
  let disableSave = true;
  let disableUpdate = true;
  let disableCancel = true;
  let disablePrint = true;

  if (create) {
    disableNew = false;
    disableSave = false;
    disableCancel = false;
    disablePrint = false;
  }
  if (edit) {
    disableUpdate = false;
    disablePrint = false;
  }
  if (view) {
    disablePrint = false;
  }

  return (
    <>
      {children({
        disableNew,
        disableSave,
        disableUpdate,
        disableCancel,
        disablePrint,
      })}
    </>
  );
};

export default PermissionValidator;