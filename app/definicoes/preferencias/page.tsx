"use client"
import React, { useState, useEffect } from 'react';
import {
    Table,
    Button,
    Modal,
    Form,
    Input,
    InputNumber,
    message,
    Space,
    Pagination,
    Spin,
    Select,
    Checkbox,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import AdminLayout from '@/components/admin/dashbord/adminDashboard';

interface Serie {
    id: number;
    nome: string;
    // other Serie properties
}

interface SerieEmVigor {
    id: number;
    serie_id: number;
    empresa_id: number;
}

const IndexPage: React.FC = () => {
    const [series, setSeries] = useState<Serie[]>([]);
    const [seriesEmVigor, setSeriesEmVigor] = useState<SerieEmVigor[]>([]);
    const [loading, setLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [form] = Form.useForm();
    const [selectedSerieEmVigor, setSelectedSerieEmVigor] = useState<SerieEmVigor | null>(null);
     const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
      const [total, setTotal] = useState(0);
    const [selectedSerieIds, setSelectedSerieIds] = useState<number[]>([]);


   const fetchSeries = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/series?page=${currentPage}&pageSize=${pageSize}`);
            if (!response.ok) {
                 throw new Error(`HTTP error! status: ${response.status}`);
             }
           const data = await response.json();
            setSeries(data.series);
            setTotal(data.total);
       } catch (error: any) {
           message.error(`Erro ao carregar séries: ${error.message}`);
      } finally {
            setLoading(false);
        }
    };


    const fetchSeriesEmVigor = async () => {
      setLoading(true);
       try {
        const response = await fetch(`/api/seriesemvigor`);
           if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
           const data = await response.json();
            setSeriesEmVigor(data);
            setSelectedSerieIds(data.map((item:SerieEmVigor) => item.serie_id))
        } catch (error: any) {
             message.error(`Erro ao carregar séries em vigor: ${error.message}`);
       } finally {
            setLoading(false);
        }
    };

  useEffect(() => {
      fetchSeries();
      fetchSeriesEmVigor();
  }, [currentPage, pageSize]);


    const handleCreate = () => {
        setSelectedSerieEmVigor(null);
        form.resetFields();
         setModalVisible(true);
    };

    const handleEdit = (serieEmVigor: SerieEmVigor) => {
        setSelectedSerieEmVigor(serieEmVigor);
        form.setFieldsValue(serieEmVigor);
        setModalVisible(true);
   };

    const handleDelete = async (id: number) => {
        try {
            const response = await fetch(`/api/seriesemvigor/${id}`, { method: 'DELETE' });
           if (!response.ok) {
               throw new Error(`HTTP error! status: ${response.status}`);
            }
            message.success('Série em vigor excluída com sucesso');
          fetchSeriesEmVigor();
         } catch (error: any) {
             message.error(`Erro ao excluir série em vigor: ${error.message}`);
       }
    };


    const handleCancel = () => {
         setModalVisible(false);
    };

    const onFinish = async (values: any) => {
        try {
            setLoading(true);
            const method = selectedSerieEmVigor ? 'PUT' : 'POST';
            const url = selectedSerieEmVigor ? `/api/seriesemvigor/${selectedSerieEmVigor.id}` : '/api/seriesemvigor';
             const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                 body: JSON.stringify(values)
            });
             if (!response.ok) {
               throw new Error(`HTTP error! status: ${response.status}`);
           }
           message.success(selectedSerieEmVigor ? 'Série em vigor atualizada com sucesso' : 'Série em vigor criada com sucesso');
            fetchSeriesEmVigor();
            setModalVisible(false);
        } catch (error: any) {
             message.error(`Erro ao salvar série em vigor: ${error.message}`);
       } finally {
           setLoading(false);
       }
  };

  const handlePageChange = (page: number, pageSize: number) => {
     setCurrentPage(page);
       setPageSize(pageSize);
    };
     const handleSerieSelect = (serieId: number, checked: boolean) => {
           if (checked) {
             setSelectedSerieIds([...selectedSerieIds, serieId]);
          } else {
            setSelectedSerieIds(selectedSerieIds.filter((id) => id !== serieId));
          }
    };
     const handleSaveSeriesEmVigor = async () => {
        try {
           setLoading(true);
            // First, delete the old ones
             await Promise.all(
               seriesEmVigor.map(item => fetch(`/api/seriesemvigor/${item.id}`, { method: 'DELETE'}))
            );

            // Now save the new ones
            await Promise.all(selectedSerieIds.map(serieId =>
             fetch('/api/seriesemvigor', {
                 method: 'POST',
                 headers: {
                    'Content-Type': 'application/json',
                 },
                body: JSON.stringify({ serie_id: serieId, empresa_id: 1 }),
           })
            ));

            message.success('Séries em vigor atualizadas com sucesso');
            fetchSeriesEmVigor();
        } catch (error: any) {
            message.error(`Erro ao salvar séries em vigor: ${error.message}`);
        }
        finally {
            setLoading(false);
        }
    };



     const columns: ColumnsType<Serie> = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
        },
        {
            title: 'Nome',
            dataIndex: 'nome',
            key: 'nome',
        },
          {
            title: 'Em Vigor',
            key: 'em_vigor',
            render: (_, record) => (
               <Checkbox
                 checked={selectedSerieIds.includes(record.id)}
                  onChange={(e) => handleSerieSelect(record.id, e.target.checked)}
                />
           ),
       },
    ];


  return (
        <AdminLayout>
            <h1>Gerenciar Séries em Vigor</h1>
             <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
             <Button type="primary" onClick={handleSaveSeriesEmVigor}>Salvar Séries Em Vigor</Button>
            </div>
             <Spin spinning={loading}>
                 <Table
                    columns={columns}
                    dataSource={series}
                     rowKey="id"
                       pagination={false} // Disable Ant Design's default pagination
                 />
                  <Pagination
                     current={currentPage}
                     pageSize={pageSize}
                    total={total}
                     onChange={handlePageChange}
                    onShowSizeChange={handlePageChange}
                    style={{ marginTop: 16, textAlign: 'center' }}
                    showSizeChanger
                  />
             </Spin>

            {/* Modal for Creating/Updating SerieEmVigor  - removed for this version */}

            </AdminLayout>
  );
};

export default IndexPage;