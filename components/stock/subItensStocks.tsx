import { Card, Button } from 'antd';
import { PlusOutlined, SkinOutlined, TagsOutlined, ShoppingOutlined, DollarOutlined } from '@ant-design/icons';

const data = [
  {
    title: "Grupos de itens",
    description: "Criar várias variantes do mesmo item usando grupos de itens",
    buttonLabel: "Novo grupo de itens",
    icon: <TagsOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
  },
  {
    title: "Itens",
    description: "Crie itens e serviços independentes que você compra e vende",
    buttonLabel: "Novo item",
    icon: <SkinOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
  },
  {
    title: "Itens Compostos",
    description: "Agrupe diferentes itens e venda-os como kits",
    buttonLabel: "Ativar agora",
    icon: <ShoppingOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
  },
  {
    title: "Listas de Preços",
    description: "Ajuste os preços dos seus itens para contatos ou transações específicas",
    buttonLabel: "Ativar agora",
    icon: <DollarOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
  }
];

const InventorySection = () => {
  return (
    <div className="container mx-auto py-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {data.map((item, index) => (
          <Card
            key={index}
            className="shadow-lg text-center"
          >
            <div className="flex justify-center mb-4">
              {item.icon}
            </div>
            <h2 className="text-xl font-semibold">{item.title}</h2>
            <p className="text-gray-500">{item.description}</p>
            <Button type="primary" className="mt-4" icon={<PlusOutlined />}>
              {item.buttonLabel}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default InventorySection;
