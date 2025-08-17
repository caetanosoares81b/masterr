import { Button, Badge, Tooltip, Modal, Dropdown, Menu, message } from 'antd';
import { 
  BellOutlined, SettingOutlined, GlobalOutlined, 
  SunOutlined, MoonOutlined, LogoutOutlined, HomeOutlined, 
  ArrowLeftOutlined,
  LockOutlined,
  UserSwitchOutlined // Ícone do Admin
} from '@ant-design/icons';
import { useTheme } from '@/app/context/ThemeContext';
import { use, useEffect, useState } from 'react';
import { useLogin } from '@/app/context/AuthContext';
import { useLanguage } from '@/app/context/LanguageContext';
import { decode } from 'jsonwebtoken';
import { useRouter, usePathname, redirect } from 'next/navigation';
import Link from 'next/link';
import ChangePasswordModal from '@/app/home/changeWp';

const { confirm } = Modal;

interface DecodedToken {
  empresa: any;
  perfil: string;
  email: string;
  exp: number;
  nome: string;
  posicao: string;
  empresas: string; // String JSON, ex: '["Empresa A", "Empresa C"]'
}

interface Notification {
  type: string;
  message: string;
  date: string;
  value: string;
}

interface UserData {
  nome: string;
  valid: boolean;
  expired: boolean;
  user: {
      empresaNome: string;
      id: number;
      pacote: string;
      nome: string;
      isAdmin: boolean;
      isVendedor: boolean;
      isSupervisor: boolean;
      empresa_id: number;
      descricao: string;
      empresa: any;
      iat: number;
      exp: number;
  }
}

const Header = () => {
  const { isAuthenticated, logout } = useLogin();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const [user, setUser] = useState<DecodedToken | null>(null);
  const [empresasArray, setEmpresasArray] = useState<string[]>([]);
  const [selectedEmpresa, setSelectedEmpresa] = useState<string | undefined>(undefined);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [nameCompany, setNameCompany] = useState<any>();
  const [loadingTheme, setLoadingTheme] = useState(false);
  const [loadingLanguage, setLoadingLanguage] = useState(false);
  const [loadingLogout, setLoadingLogout] = useState(false);
  const [loadingRedirect, setLoadingRedirect] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
   const [currentDateTime, setCurrentDateTime] = useState<string>('');

  const router = useRouter();
  const pathname = usePathname();
  const isStartPage = pathname === "/start";
  

  const lastPathSegment = pathname.split('/').filter(Boolean).pop() || 'Início';

    useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
        const formattedDateTime = now.toLocaleString('pt-PT', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
             second: '2-digit',
            hour12: false
        });
        setCurrentDateTime(formattedDateTime);
    };

    updateDateTime();
    const intervalId = setInterval(updateDateTime, 1000); // Atualiza a cada segundo

    return () => clearInterval(intervalId);
}, []);


  
  const verifyToken = async () => {
    try {
      const token = localStorage.getItem("user");
      const companyData = localStorage.getItem("companyData");
      
      if (token) {
           const response = await fetch(`${process.env.NEXT_PUBLIC_URL_BASE}/verifyToken`, {
              headers: { Authorization: `Bearer ${token}` },
           });
           
          if (!response.ok) {
                const errorData = await response.json();
                if (errorData?.message) {
                    throw new Error(errorData.message);
                }
                throw new Error(`Erro na verificação do token: ${response.statusText}`);
          }
           const data: UserData = await response.json();
           
           // Check if companyData exists and update userData accordingly
           if (companyData) {
             const parsedCompanyData = JSON.parse(companyData);
             data.user = {
               ...data.user,
               empresaNome: parsedCompanyData.descricao,
               empresa_id: parsedCompanyData.id
             };
           }
           
           console.log(data);
           setUserData(data);
        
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
    const actualCompany = localStorage.getItem("companyData");
    if (token ) {
      try {
        const decodedUser: DecodedToken = decode(token) as DecodedToken;
        if (decodedUser) {
          if(actualCompany){
            const parsedCompanyData = JSON.parse(actualCompany);
            setSelectedEmpresa(parsedCompanyData.nome);
            setNameCompany(parsedCompanyData.descricao)
          }
          else{
            setSelectedEmpresa(decodedUser.empresa.nome);
            setNameCompany(decodedUser.empresa.descricao)
          }
          setUser(decodedUser);
          setEmpresasArray(decodedUser.empresa);
          console.log(decodedUser.empresa)
        }
      } catch (error) {
        console.error("Erro ao decodificar o token:", error);
      }
    }
    if (actualCompany) {
      try {
        const parsedCompanyData = JSON.parse(actualCompany);
       console.log(parsedCompanyData)
      } catch (error) {
        console.error("Erro ao analisar os dados da empresa:", error);
      }
    }


  }, []);


 
  
  
  const handleToggleTheme = () => {
    setLoadingTheme(true);
    setTimeout(() => {
      toggleTheme();
      setLoadingTheme(false);
    }, 1000);
  };

  const handleToggleLanguage = () => {
    setLoadingLanguage(true);
    setTimeout(() => {
      setLanguage(language === 'pt' ? 'en' : 'pt');
      setLoadingLanguage(false);
    }, 1000);
  };

  const handleLogout = () => {
    setLoadingLogout(true);
    confirm({
      title: 'Tem certeza de que deseja sair?',
      content: 'Você será redirecionado para a página inicial.',
      okText: 'Sair',
      cancelText: 'Cancelar',
      onOk: () => {
        logout();
        localStorage.removeItem("token");
        localStorage.removeItem("companyData");
        localStorage.removeItem("user");
        localStorage.removeItem("userId");
        setLoadingLogout(false);
        router.push('/');
      },
      onCancel: () => setLoadingLogout(false),
    });
  };

  const handleRedirect = (path: string) => {
    setLoadingRedirect(true);
    setTimeout(() => {
      router.push(path);
      setLoadingRedirect(false);
    }, 500);
  };

  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleOpenModal = () => {
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };

  const redirectToHome = () => {
    if(userData?.user.isSupervisor){
      console.log(userData?.user.isSupervisor)
      handleRedirect("/home")
      return;}
   
      else{
        handleRedirect("/start")
        return
      }
  };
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
    <div className="flex flex-col z-49 top-0 left-0 right-0 justify-center items-center w-full">
      <ChangePasswordModal
        visible={isModalVisible}
        onCancel={handleCloseModal}
      />
      {loadingRedirect && <div className="fixed inset-0 bg-black opacity-50 z-50"></div>}

      <header className={`w-full flex items-center justify-between p-4 h-16 ${theme === 'light' ? 'bg-white border-b border-gray-200' : 'bg-gray-800 border-b border-gray-600'} z-9`}>
        <div className='flex items-center gap-6'>
          <img src="/Login.png" alt="Logo" className="w-32 cursor-pointer" onClick={() => handleRedirect(isStartPage ? "/" : "/start")} />
        </div>

        <div className="flex items-center space-x-4">
          <Button icon={<LockOutlined/>} onClick={handleOpenModal}>Alterar senha</Button>
          {!isStartPage && (
            <Button
              type="primary"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={redirectToHome}
            >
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
              onClick={handleToggleTheme}
              loading={loadingTheme}
              className={`${theme === 'light' ? 'text-gray-600' : 'text-white'}`}
            />
          </Tooltip>

          <Tooltip title={language === 'pt' ? 'Mudar para inglês' : 'Switch to Portuguese'}>
            <Button
              shape="circle"
              icon={<GlobalOutlined />}
              onClick={handleToggleLanguage}
              loading={loadingLanguage}
              className={`${theme === 'light' ? 'text-gray-600' : 'text-white'}`}
            />
          </Tooltip>

          <SettingOutlined className={`${theme === 'light' ? 'text-gray-600' : 'text-white'} text-xl`} />
           
          {userData?.user?.isAdmin && (
          <Link href="/administrador">
            <Tooltip title="Admin">
              <Button
                shape="circle"
                icon={<UserSwitchOutlined />}
                className={`${theme === 'light' ? 'text-gray-600' : 'text-white'}`}
              />
            </Tooltip>
          </Link>
          )}

          {isAuthenticated && (
            <Tooltip title="Sair">
              <Button
                shape="circle"
                icon={<LogoutOutlined />}
                onClick={handleLogout}
                loading={loadingLogout}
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
            onClick={() => router.back()}
          />
          <span className="ml-2 text-md text-blue-700 font-semibold">{lastPathSegment.toLocaleUpperCase()}</span>
        </div>

        <div className="flex items-center gap-4 p-4">
          <span className="text-md text-blue-700 font-semibold">Olá, {userData ? userData.user.nome : 'Usuário'}</span>
          <span className="text-sm text-gray-600">| {userData?.user? userData.user.empresaNome :'' } - {currentDateTime}</span>
        </div>
      </div>
    </div>
  );
};

export default Header;