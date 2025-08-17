"use client"
import React, { useState } from 'react';
import { Button, Form, Input, Select, message } from 'antd';
import { DocumentType } from '@/app/utils/auth';// Define your document types here

const { Option } = Select;

interface DocumentFormProps {
  documentTypes: DocumentType[];
  onSave: (document: DocumentType) => void;
  onCancel: () => void;
  initialValues?: DocumentType;
}const DocumentForm: React.FC<DocumentFormProps> = ({ documentTypes, onSave, onCancel, initialValues }) => {
  const [form] = Form.useForm();

  React.useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    } else {
      form.resetFields();
    }
  }, [initialValues, form]);
   const handleFinish = (values: any) => {
    onSave(values);
  };

  const handleCancel = () => {
    // Save as draft or handle logic
    message.info('Documento salvo como rascunho');
    onCancel();
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      initialValues={initialValues}
    >
      <Form.Item
        name="title"
        label="Título"
        rules={[{ required: true, message: 'Por favor, insira o título!' }]}
      >
        <Input />
      </Form.Item>

      <Form.Item
        name="type"
        label="Tipo"
        rules={[{ required: true, message: 'Por favor, selecione o tipo!' }]}
      >
        <Select>
          {documentTypes.map(type => (
            <Option key={type.id} value={type.id}>
              {type.name}
            </Option>
          ))}
        </Select>
      </Form.Item>

      <Form.Item
        name="content"
        label="Conteúdo"
        rules={[{ required: true, message: 'Por favor, insira o conteúdo!' }]}
      >
        <Input.TextArea rows={4} />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit">
          Salvar
        </Button>
        <Button type="default" onClick={handleCancel} style={{ marginLeft: '8px' }}>
          Cancelar
        </Button>
      </Form.Item>
    </Form>
  );
};

export default DocumentForm;
