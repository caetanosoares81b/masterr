
import { Button, Badge, Tooltip, Modal, Dropdown, Menu, Select, Avatar, message } from 'antd';
import { 
  BellOutlined, SettingOutlined, GlobalOutlined, 
  SunOutlined, MoonOutlined, LogoutOutlined, HomeOutlined, 
  ArrowLeftOutlined
} from '@ant-design/icons';
import { useTheme } from '@/app/context/ThemeContext';
import { useEffect, useState } from 'react';
import { useLogin } from '@/app/context/AuthContext';
import { useLanguage } from '@/app/context/LanguageContext';
import { decode } from 'jsonwebtoken';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

const { confirm } = Modal;
const { Option } = Select;

interface DecodedToken {
  perfil: string;
  email: string;
  exp: number;
  nome: string;
  id:string
  posicao: string;
  empresas: string; // String JSON, ex: '["Empresa A", "Empresa C"]'
}

interface Notification {
  type: string;
  message: string;
  date: string;
  value: string;
}

const AdminHeader = () => {
  const { isAuthenticated, logout } = useLogin();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const [user, setUser] = useState<DecodedToken | null>(null);
  const [empresasArray, setEmpresasArray] = useState<string[]>([]);
  const [selectedEmpresa, setSelectedEmpresa] = useState<string | undefined>(undefined);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [nameCompany,setNameCompany]=useState<any>()
  const [companys,setCompanys] = useState<any>()
  const [logoCompany, setLogoCompany] = useState<string>()
  const router = useRouter();
  const pathname = usePathname();
  const isStartPage = pathname === "/start";
  const lastPathSegment = pathname.split('/').filter(Boolean).pop() || 'Início';

  
  const verifyToken = async () => {
    try {
         const token = localStorage.getItem("user");
        if (token) {
             const response = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/verifyToken`, {
                headers: { Authorization: `Bearer ${token}` },
             });
             
            if (!response.ok) {
                  const errorData = await response.json();
                   if (errorData?.message) {
                        throw new Error(errorData.message);
                    }
                     throw new Error( `Erro na verificação do token: ${response.statusText}`);
                }
             const data = await response.json();
            if (data.user) {
                // Atualizar contexto/estado do usuário se necessário
            }
      } else {
            message.warning("Usuário não autenticado. Por favor, faça login.", 3);
            router.push("/");
            return;
      }
     }  catch (error:any) {
         if(error instanceof SyntaxError){
                 console.error("Erro na verificação do token:", error);
                 message.error("Sessão expirada. Por favor, faça login novamente.", 3);
                   router.push("/");
                 return;
        }
            console.error('Erro na verificação do token:', error);
             message.error(error.message || 'Erro ao verificar o token.')
         
     }
 };


 useEffect(() => {
      verifyToken();
 }, []);

  useEffect(() => {
    const token = localStorage.getItem("user");
   

    if (token ) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser) {
          setUser(decodedUser);

          // Converte o campo 'empresas' de string JSON para array
          let empresasList: string[] = [];
          try {
            empresasList = JSON.parse(decodedUser.empresas);
            if (Array.isArray(empresasList)) {
              setEmpresasArray(empresasList);
              setSelectedEmpresa(empresasList[0] || undefined);
            } else {
              console.warn("O campo 'empresas' não é uma lista JSON válida.");
            }
          } catch (error) {
            console.error("Erro ao converter 'empresas' para array:", error);
          }
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }

    // Simula a obtenção de notificações
    setNotifications([
     
    ]);
  }, [user?.id]);

  const handleLogout = () => {
    confirm({
      title: 'Tem certeza de que deseja sair?',
      content: 'Você será redirecionado para a página inicial.',
      okText: 'Sair',
      cancelText: 'Cancelar',
      onOk: () => {
        logout();
        localStorage.removeItem("token");
        localStorage.removeItem("companyData");
        router.push('/');
      },
    });
  };
  const redirectStart =()=>{
    router.push('/start')
  }

  const notificationMenu = (
    <Menu>
      {notifications.length > 0 ? (
        notifications.map((notification, index) => (
          <Menu.Item key={index}>
            <span>{notification.message}</span>
            <br />
            <span><strong>{notification.value}</strong> - {notification.date}</span>
          </Menu.Item>
        ))
      ) : (
        <Menu.Item>
          <span>Sem notificações</span>
        </Menu.Item>
      )}
    </Menu>
  );

  return (
    <div className=" flex flex-col z-49 top-0 left-0 right-0 justify-center items-center w-full">
      <header className={`w-full flex items-center justify-between p-4 h-16 ${theme === 'light' ? 'bg-white border-b border-gray-200' : 'bg-gray-800 border-b border-gray-600'} z-9`}>
        <div className='flex items-center gap-6'>
          
        </div>

        <div className="flex items-center space-x-4">
          {!isStartPage && (
            <Button type="primary" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={redirectStart}>
              <HomeOutlined />
            </Button>
          )}
          {!isStartPage && (
            <Dropdown overlay={notificationMenu} trigger={['click']}>
              <Badge count={notifications.length}>
                <BellOutlined className={`${theme === 'light' ? 'text-gray-600' : 'text-white'} text-xl cursor-pointer`} />
              </Badge>
            </Dropdown>
          )}

          <Tooltip title={theme === 'light' ? 'Mudar para modo escuro' : 'Mudar para modo claro'}>
            <Button
              shape="circle"
              icon={theme === 'light' ? <MoonOutlined /> : <SunOutlined />}
              onClick={toggleTheme}
              className={`${theme === 'light' ? 'text-gray-600' : 'text-white'}`}
            />
          </Tooltip>
          
          <Tooltip title={language === 'pt' ? 'Mudar para inglês' : 'Switch to Portuguese'}>
            <Button
              shape="circle"
              icon={<GlobalOutlined />}
              onClick={() => setLanguage(language === 'pt' ? 'en' : 'pt')}
              className={`${theme === 'light' ? 'text-gray-600' : 'text-white'}`}
            />
          </Tooltip>

          <SettingOutlined className={`${theme === 'light' ? 'text-gray-600' : 'text-white'} text-xl`} />
          {isAuthenticated && (
            <Tooltip title="Sair">
              <Button
                shape="circle"
                icon={<LogoutOutlined />}
                onClick={handleLogout}
                className={`${theme === 'light' ? 'text-gray-600' : 'text-white'}`}
              />
            </Tooltip>
          )}
        </div>
      </header>

      <div className="w-full flex items-center justify-between px-5 bg-gray-50">
      <div className="flex items-center">
          <ArrowLeftOutlined
            style={{ color: "black", fontSize: 22 }}
            onClick={router.back}
          />
          <span className="ml-2 text-md text-blue-700 font-semibold">{lastPathSegment.toLocaleUpperCase()} {}</span>
        </div>
       
        <div className="flex items-center gap-4 p-4">

      
          <span className="text-md text-blue-700 font-semibold">Olá, {user ? user.nome : 'Usuário'}</span>
          <span className="text-sm text-gray-600">Posição: {user?.posicao}</span>
         {nameCompany}
          <span className="text-sm text-gray-400">{new Date().toLocaleDateString('pt-BR')}</span>
        </div>
      </div>
    </div>
  );
};

export default AdminHeader;
