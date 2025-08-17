import { useLogin } from "@/app/context/AuthContext";
import { useLanguage } from "@/app/context/LanguageContext";
import { useTheme } from "@/app/context/ThemeContext";
import { InboxOutlined } from "@ant-design/icons"
import { Content } from "antd/es/layout/layout"
import Dragger from "antd/es/upload/Dragger"
import { decode } from "jsonwebtoken";
import { useEffect, useState } from "react";


interface DecodedToken {
    perfil: string;
    email: string;
    exp: number;  // Para controlar a expiração do token
  }
  const ItenStok = () => {
    const { isAuthenticated, logout } = useLogin();  // Acessa as funções e estado de autenticação
    const { theme, toggleTheme } = useTheme();  // Acessa as funções e estado de tema
    const { language, setLanguage } = useLanguage();  // Acessa as funções e estado de idioma
    const [user, setUser] = useState<DecodedToken | null>(null);  // Define o estado do usuário com o tipo DecodedToken
  
   
    
    useEffect(() => {
      const token = localStorage.getItem("user");  // Recupera o token JWT armazenado
  
      if (token) {
        try {
          const decodedUser: DecodedToken = decode(token) as DecodedToken;
     console.log(decodedUser.perfil)
          if (decodedUser) {
            setUser(decodedUser);  // Define os dados do usuário no estado
            
          }
        } catch (error) {
          console.error("Erro ao decodificar o token:", error);
        }
      }
    }, []);

    return(<><Content style={{ margin: '24px 16px', padding: 24, backgroundColor: '#fff' }}>
        <div><div>
        <h1 className="text-2xl font-bold">Olá, {user?.perfil}</h1>
        <p className="text-gray-600">devpratico |</p>
      </div></div>
        <h1>Novo item</h1>
        <div className="bg-white p-6 rounded shadow">
            <div className="grid grid-cols-2 gap-6">
                <div>
                    <div className="mb-4">
                        <label className="block text-gray-700">Tipo</label>
                        <div className="flex items-center">
                            <input type="radio" name="tipo" id="bens" className="mr-2" />
                            <label htmlFor="bens" className="mr-4">Bens</label>
                            <input type="radio" name="tipo" id="servico" className="mr-2" />
                            <label htmlFor="servico">Serviço</label>
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700">Nome<span className="text-red-500">*</span></label>
                        <input type="text" className="border rounded w-full p-2" />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700">SKU</label>
                        <input type="text" className="border rounded w-full p-2" />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700">Unidade<span className="text-red-500">*</span></label>
                        <input type="text" className="border rounded w-full p-2" placeholder="Selecione ou digite para adicionar" />
                    </div>
                    <div className="mb-4">
                        <input type="checkbox" id="item-retornavel" className="mr-2" />
                        <label htmlFor="item-retornavel" className="text-gray-700">Item retornável</label>
                    </div>
                </div>
                <div className="flex justify-center items-center border-dashed border-2 border-gray-300 rounded p-6">
                    <Dragger >
                        <p className="ant-upload-drag-icon">
                            <InboxOutlined />
                        </p>
                        <p className="ant-upload-text">Arraste a(s) imagem(ns) aqui ou clique para carregar</p>
                        <p className="ant-upload-hint">Você pode adicionar até 15 imagens, cada uma não excedendo 5 MB.</p>
                    </Dragger>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-6 mt-6">
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-gray-700">Dimensões</label>
                        <input type="text" className="border rounded w-full p-2" placeholder="Comprimento" />
                    </div>
                    <div>
                        <input type="text" className="border rounded w-full p-2 mt-6" placeholder="Largura" />
                    </div>
                    <div>
                        <input type="text" className="border rounded w-full p-2 mt-6" placeholder="Altura" />
                    </div>
                    <div>
                        <label className="block text-gray-700">Unidade</label>
                        <select className="border rounded w-full p-2">
                            <option>centímetro</option>
                            <option>metro</option>
                            <option>polegada</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label className="block text-gray-700">Peso</label>
                    <input type="text" className="border rounded w-full p-2" placeholder="Kg" />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-6 mt-6">
                <div>
                    <label className="block text-gray-700">Fabricante</label>
                    <input type="text" className="border rounded w-full p-2" placeholder="Selecione ou adicione fabricante" />
                </div>
                <div>
                    <label className="block text-gray-700">Marca</label>
                    <input type="text" className="border rounded w-full p-2" placeholder="Selecione ou adicione marca" />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-6 mt-6">
                <div>
                    <label className="block text-gray-700">UPC</label>
                    <input type="text" className="border rounded w-full p-2" placeholder="Digite o código de barras" />
                </div>
                <div>
                    <label className="block text-gray-700">EAN</label>
                    <input type="text" className="border rounded w-full p-2" placeholder="Digite o código de barras" />
                </div>
            </div>
        </div>
        
    </Content></>)
}

export default ItenStok