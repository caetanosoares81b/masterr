import React, { useRef } from 'react';
import { Modal, Table, Typography, Card, Statistic, Button } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useReactToPrint } from 'react-to-print';

const { Text } = Typography;

interface CaixaHistoricoModalProps {
    isVisible: boolean;
    onClose: () => void;
    historico: {
        id: number;
        saldo_inicial: number;
        saldo_atual: number;
        total_vendas: number;
        historico: Array<{
            id: number;
            valor: string;
            hora: string;
            client: string;
            nome_usuario: string;
        }>;
    } | null;
}

const CaixaHistoricoModal: React.FC<CaixaHistoricoModalProps> = ({
    isVisible,
    onClose,
    historico
}) => {
    const componentRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        documentTitle: `Historico_Caixa_${historico?.id || 'unknown'}_${dayjs().format('YYYY-MM-DD')}`,
        bodyClass: 'print-body',
        contentRef: componentRef,
        pageStyle: `
            @page {
                size: A4;
                margin: 20mm;
            }
            @media print {
                body {
                    padding: 0;
                    margin: 0;
                }
                .ant-table {
                    font-size: 12px;
                }
                .ant-table-thead > tr > th {
                    background-color: #f0f0f0 !important;
                    -webkit-print-color-adjust: exact;
                }
            }
        `,
        onAfterPrint: () => {
            console.log('Impressão concluída');
        }
    });

    const columns = [
        {
            title: 'Hora',
            dataIndex: 'hora',
            key: 'hora',
            render: (hora: string) => dayjs(hora).format('HH:mm:ss')
        },
        {
            title: 'Cliente',
            dataIndex: 'client',
            key: 'client'
        },
        {
            title: 'Valor',
            dataIndex: 'valor',
            key: 'valor',
            render: (valor: string) => `${parseFloat(valor).toFixed(2)} MT`
        },
        {
            title: 'Vendedor',
            dataIndex: 'nome_usuario',
            key: 'nome_usuario'
        }
    ];

    return (
        <Modal
            title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Histórico do Caixa</span>
                    <Button 
                        icon={<PrinterOutlined />} 
                        onClick={() => handlePrint()}
                        type="primary"
                        style={{ marginRight: '25px' }}
                    >
                        Imprimir
                    </Button>
                </div>
            }
            open={isVisible}
            onCancel={onClose}
            width={800}
            footer={null}
        >
            {historico && (
                <>
                    <div ref={componentRef} style={{ padding: '20px' }}>
                        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Histórico do Caixa</h2>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                            <div>
                                <h3>Saldo Inicial: {historico.saldo_inicial.toFixed(2)} MT</h3>
                            </div>
                            <div>
                                <h3>Total Vendas: {historico.total_vendas.toFixed(2)} MT</h3>
                            </div>
                            <div>
                                <h3>Saldo Atual: {historico.saldo_atual.toFixed(2)} MT</h3>
                            </div>
                        </div>
                        <Table
                            dataSource={historico.historico}
                            columns={columns}
                            pagination={false}
                            bordered
                        />
                        <div style={{ marginTop: '20px', textAlign: 'right' }}>
                            <p>Impresso em: {dayjs().format('DD/MM/YYYY HH:mm:ss')}</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                        <Card>
                            <Statistic
                                title="Saldo Inicial"
                                value={historico.saldo_inicial}
                                precision={2}
                                suffix="MT"
                            />
                        </Card>
                        <Card>
                            <Statistic
                                title="Total Vendas"
                                value={historico.total_vendas}
                                precision={2}
                                suffix="MT"
                                valueStyle={{ color: '#3f8600' }}
                            />
                        </Card>
                        <Card>
                            <Statistic
                                title="Saldo Atual"
                                value={historico.saldo_atual}
                                precision={2}
                                suffix="MT"
                                valueStyle={{ color: '#1890ff' }}
                            />
                        </Card>
                    </div>
                    <Table
                        dataSource={historico.historico}
                        columns={columns}
                        pagination={false}
                        scroll={{ y: 300 }}
                        rowKey="id"
                    />
                </>
            )}
        </Modal>
    );
};

export default CaixaHistoricoModal;