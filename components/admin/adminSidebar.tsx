// components/SidebarMenu.js
import { Menu } from 'antd';

import Link from 'next/link';
import { roles } from './admin';

const SidebarMenu = ({ userRole }:any) => (
  <Menu theme="dark" mode="inline">
    {userRole === roles.SUPER_ADMIN && (
      <>
        <Menu.Item key="1">
          <Link href="/super_admin">Dashboard Super Admin</Link>
        </Menu.Item>
        <Menu.Item key="2">
          <Link href="/super_admin/manage_database">Gerir Base de Dados</Link>
        </Menu.Item>
      </>
    )}
    {userRole === roles.ADMIN && (
      <>
        <Menu.Item key="3">
          <Link href="/admin">Dashboard Admin</Link>
        </Menu.Item>
        <Menu.Item key="4">
          <Link href="/admin/manage_profiles">Gerir Perfis</Link>
        </Menu.Item>
        <Menu.Item key="5">
          <Link href="/admin/configure_pos">Configurar POS</Link>
        </Menu.Item>
      </>
    )}
    {userRole === roles.SUPERVISOR && (
      <>
        <Menu.Item key="6">
          <Link href="/supervisor">Dashboard Supervisor</Link>
        </Menu.Item>
      </>
    )}
    {userRole === roles.OPERATOR && (
      <>
        <Menu.Item key="7">
          <Link href="/operator">Dashboard Operador</Link>
        </Menu.Item>
      </>
    )}
    {userRole === roles.CUSTOMIZED && (
      <>
        <Menu.Item key="8">
          <Link href="/customized">Dashboard Personalizado</Link>
        </Menu.Item>
      </>
    )}
  </Menu>
);

export default SidebarMenu;
