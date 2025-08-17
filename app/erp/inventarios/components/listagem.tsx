'use client';

import React, { useEffect, useState } from 'react';
import { Table, Button, Input, Popconfirm, Modal, Form, notification, Row, Col } from 'antd';
import { SearchOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { ColumnType } from 'antd/es/table';
import { Key } from 'react';

interface Artigo {
    key: string;
    codigo: string;
    descricao: string;
    armazem: string;
    lote?: string;
    quantidade: number;
    valorCompra: number;
    unidade: string;
}

const LocalStorageExample: React.FC = () => {
    const [artigos, setArtigos] = useState<Artigo[]>([]);
    const [editingArticle, setEditingArticle] = useState<Artigo | null>(null);
    const [searchText, setSearchText] = useState<string>('');
    const [filteredArtigos, setFilteredArtigos] = useState<Artigo[]>([]);
    const [filters, setFilters] = useState<Record<string, string | undefined>>({});

    useEffect(() => {
        const data = localStorage.getItem("document");
        const storedData = data ? JSON.parse(data) : null;

        if (storedData && Array.isArray(storedData.artigos)) {
            setArtigos(storedData.artigos);
            setFilteredArtigos(storedData.artigos);
        }
    }, []);

    const handleEdit = (artigo: Artigo) => {
        setEditingArticle(artigo);
    };

    const handleDelete = (key: string) => {
        const updatedArtigos = artigos.filter((artigo) => artigo.key !== key);
        setArtigos(updatedArtigos);
        setFilteredArtigos(updatedArtigos);
        localStorage.setItem("erpFormData", JSON.stringify({ artigos: updatedArtigos }));
        notification.success({ message: 'Artigo deletado com sucesso!' });
    };

    const handleSave = (values: Artigo) => {
        const updatedArtigos = artigos.map((artigo) =>
            artigo.key === values.key ? { ...artigo, ...values } : artigo
        );
        setArtigos(updatedArtigos);
        setFilteredArtigos(updatedArtigos);
        localStorage.setItem("erpFormData", JSON.stringify({ artigos: updatedArtigos }));
        notification.success({ message: 'Artigo atualizado com sucesso!' });
        setEditingArticle(null);
    };

    const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setSearchText(value);
        const filtered = artigos.filter((artigo) =>
            artigo.descricao.toLowerCase().includes(value.toLowerCase())
        );
        setFilteredArtigos(filtered);
    };

    const handleFilterChange = (value: string | undefined, key: string) => {
        setFilters((prevFilters) => ({
            ...prevFilters,
            [key]: value,
        }));
    };

    const filteredData = filteredArtigos.filter((artigo) => {
        return Object.keys(filters).every((key) => {
            if (!filters[key]) return true; // Skip if no filter
            if (key === 'codigo') return artigo.codigo.includes(filters[key] as string);
            if (key === 'armazem') return artigo.armazem.includes(filters[key] as string);
            if (key === 'lote') return artigo.lote?.includes(filters[key] as string) || false; // Ensure boolean return
            return true;
        });
    });

    const columns: ColumnType<Artigo>[] = [
        {
            title: 'Código',
            dataIndex: 'codigo',
            key: 'codigo',
            sorter: (a: Artigo, b: Artigo) => a.codigo.localeCompare(b.codigo),
            filters: Array.from(new Set(artigos.map(artigo => artigo.codigo)))
                .map(codigo => ({ text: codigo || '', value: codigo || '' })), // Ensure non-undefined values
            onFilter: (value: Key | boolean, artigo: Artigo) => 
                typeof value === 'string' ? artigo.codigo.includes(value) : false,
        },
        {
            title: 'Descrição',
            dataIndex: 'descricao',
            key: 'descricao',
            sorter: (a: Artigo, b: Artigo) => a.descricao.localeCompare(b.descricao),
        },
        {
            title: 'Armazém',
            dataIndex: 'armazem',
            key: 'armazem',
            filters: Array.from(new Set(artigos.map(artigo => artigo.armazem)))
                .map(armazem => ({ text: armazem || '', value: armazem || '' })), // Ensure non-undefined values
            onFilter: (value: Key | boolean, artigo: Artigo) => 
                typeof value === 'string' ? artigo.armazem.includes(value) : false,
        },
        {
            title: 'Lote',
            dataIndex: 'lote',
            key: 'lote',
            filters: Array.from(new Set(artigos.map(artigo => artigo.lote)))
                .map(lote => ({ text: lote || '', value: lote || '' })), // Ensure non-undefined values
            onFilter: (value: Key | boolean, artigo: Artigo) => 
                typeof value === 'string' ? artigo.lote?.includes(value) || false : false,
        },
        {
            title: 'Quantidade',
            dataIndex: 'quantidade',
            key: 'quantidade',
            sorter: (a: Artigo, b: Artigo) => a.quantidade - b.quantidade,
        },
        {
            title: 'Valor de Compra',
            dataIndex: 'valorCompra',
            key: 'valorCompra',
            sorter: (a: Artigo, b: Artigo) => a.valorCompra - b.valorCompra,
        },
        {
            title: 'Ações',
            key: 'actions',
            render: (text: string, artigo: Artigo) => (
                <>
                    <Button 
                        onClick={() => handleEdit(artigo)} 
                        type="link" 
                        icon={<EditOutlined />} 
                        style={{ padding: 0 }}
                    >
                        Editar
                    </Button>
                    <Popconfirm
                        title="Tem certeza que deseja deletar?"
                        onConfirm={() => handleDelete(artigo.key)}
                    >
                        <Button 
                            type="link" 
                            danger 
                            icon={<DeleteOutlined />} 
                            style={{ padding: 0 }}
                        >
                            Deletar
                        </Button>
                    </Popconfirm>
                </>
            ),
        },
    ];
    

    return (
        <div className="container mx-auto p-6 bg-white shadow-lg rounded-lg">
            <h1 className="text-2xl font-bold mb-4">Documentos Armazenados</h1>

            <Input.Search
                placeholder="Pesquisar por descrição"
                onChange={handleSearch}
                style={{ marginBottom: '20px', width: '300px' }} // Adjusted width
                value={searchText}
                allowClear
                enterButton={<SearchOutlined />}
            />

            <Table
                columns={columns}
                dataSource={filteredData} // Use filtered data
                pagination={{ pageSize: 5 }}
                rowKey="key"
                scroll={{ x: 'max-content' }}
            />

            {editingArticle && (
               <Modal
               title="Editar Artigo"
               visible={true}
               onCancel={() => setEditingArticle(null)}
               footer={null}
               bodyStyle={{ padding: '20px' }} // Padding around the body
               width="80%" // Set modal width to 80%
           >
               <Form
                   initialValues={editingArticle}
                   onFinish={handleSave}
                   layout="vertical" // Vertical layout for better organization
               >
                   <Form.Item name="key" style={{ display: 'none' }}>
                       <Input />
                   </Form.Item>
           
                   {/* Grouping Information Fields */}
                   <h3 style={{ marginBottom: '16px', fontWeight: 'bold' }}>Informações do Artigo</h3>
           
                   <Row gutter={16}>
                       <Col span={12}>
                           <Form.Item 
                               name="codigo" 
                               label={<span><EditOutlined /> Código</span>} 
                               rules={[{ required: true, message: 'Por favor, insira o código!' }]}
                           >
                               <Input placeholder="Digite o código do artigo" />
                           </Form.Item>
                       </Col>
                       <Col span={12}>
                           <Form.Item 
                               name="descricao" 
                               label={<span><EditOutlined /> Descrição</span>} 
                               rules={[{ required: true, message: 'Por favor, insira a descrição!' }]}
                           >
                               <Input placeholder="Digite a descrição do artigo" />
                           </Form.Item>
                       </Col>
                   </Row>
           
                   <Row gutter={16}>
                       <Col span={12}>
                           <Form.Item 
                               name="armazem" 
                               label={<span><EditOutlined /> Armazém</span>} 
                               rules={[{ required: true, message: 'Por favor, insira o armazém!' }]}
                           >
                               <Input placeholder="Digite o armazém" />
                           </Form.Item>
                       </Col>
                       <Col span={12}>
                           <Form.Item 
                               name="lote" 
                               label={<span><EditOutlined /> Lote</span>}
                           >
                               <Input placeholder="Digite o lote (opcional)" />
                           </Form.Item>
                       </Col>
                   </Row>
           
                   {/* Grouping Quantity and Value Fields */}
                   <h3 style={{ margin: '16px 0', fontWeight: 'bold' }}>Detalhes Financeiros</h3>
           
                   <Row gutter={16}>
                       <Col span={12}>
                           <Form.Item 
                               name="quantidade" 
                               label={<span><EditOutlined /> Quantidade</span>} 
                               rules={[{ required: true, message: 'Por favor, insira a quantidade!' }]}
                           >
                               <Input type="number" placeholder="Digite a quantidade" />
                           </Form.Item>
                       </Col>
                       <Col span={12}>
                           <Form.Item 
                               name="valorCompra" 
                               label={<span><EditOutlined /> Valor de Compra</span>} 
                               rules={[{ required: true, message: 'Por favor, insira o valor de compra!' }]}
                           >
                               <Input type="number" placeholder="Digite o valor de compra" />
                           </Form.Item>
                       </Col>
                   </Row>
           
                   {/* Footer with Buttons */}
                   <Form.Item style={{ display: 'flex', justifyContent: 'flex-end' }}>
                       <Button 
                           type="default" 
                           onClick={() => setEditingArticle(null)} 
                           style={{ marginRight: '10px' }}
                       >
                           Cancelar
                       </Button>
                       <Button 
                           type="primary" 
                           htmlType="submit"
                       >
                           Salvar
                       </Button>
                   </Form.Item>
               </Form>
           </Modal>
           
            )}
        </div>
    );
};

export default LocalStorageExample;
