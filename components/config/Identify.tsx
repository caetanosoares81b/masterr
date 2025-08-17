import { Form, Input, Select, Checkbox, Button, notification } from 'antd';
import { useState } from 'react';
import axios from 'axios';

const { Option } = Select;

export default function Identify() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Função para registrar o usuário
  const handleRegister = async (values: any) => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:3002/api/register', {
        username: values.utilizador,
        email: values.email,
        password: values.password,
        telemovel: values.telemovel,
        perfil: values.perfil,
        idioma: values.idioma,
        permissions: values.permissions,
      });
      notification.success({ message: 'Sucesso', description: 'Usuário registrado com sucesso!' });
      console.log('Usuário registrado:', response.data);
    } catch (error) {
      notification.error({ message: 'Erro', description: 'Erro ao registrar o usuário.' });
      console.error('Erro ao registrar usuário:', error);
    } finally {
      setLoading(false);
    }
  };

  // Submissão do formulário
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await handleRegister(values); // Chama a função de registro
    } catch (error) {
      console.error('Erro no formulário:', error);
    }
  };

  return (
    <div className='px-16'>
      <div className=' bg-gray-100 p-10 rounded-lg'>

     
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item label="Utilizador" name="utilizador" initialValue="Admin" rules={[{ required: true, message: 'Por favor, insira o utilizador' }]}>
          <Input />
        </Form.Item>
        <Form.Item label="E-mail" name="email" initialValue="999@gmail.com" rules={[{ required: true, type: 'email', message: 'Por favor, insira um e-mail válido' }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Telemóvel" name="telemovel" rules={[{ required: true, message: 'Por favor, insira o número de telemóvel' }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Perfil sugerido" name="perfil" initialValue="super-admin" rules={[{ required: true, message: 'Por favor, selecione um perfil' }]}>
          <Select>
            <Option value="super-admin">Super Administrador</Option>
            <Option value="admin">Administrador</Option>
            <Option value="tecnico">Técnico</Option>
          </Select>
        </Form.Item>
        <Form.Item label="Idioma" name="idioma" initialValue="pt" rules={[{ required: true, message: 'Por favor, selecione um idioma' }]}>
          <Select>
            <Option value="pt">Português</Option>
            <Option value="en">Inglês</Option>
          </Select>
        </Form.Item>
        <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Por favor, insira a senha' }]}>
          <Input.Password />
        </Form.Item>
        <Form.Item label="Confirmação" name="confirm" dependencies={['password']} rules={[
          { required: true, message: 'Por favor, confirme a senha' },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error('As senhas não correspondem'));
            },
          }),
        ]}>
          <Input.Password />
        </Form.Item>
        <Form.Item name="permissions">
          <Checkbox.Group>
            <Checkbox value="super-admin" defaultChecked>Super Administrador</Checkbox>
            <Checkbox value="admin">Administrador</Checkbox>
            <Checkbox value="tecnico">Técnico</Checkbox>
          </Checkbox.Group>
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            Registrar
          </Button>
        </Form.Item>
      </Form>
      </div>
    </div>
  );
}
