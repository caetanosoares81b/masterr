"use client"
import React, { useState } from 'react';
import { Tabs } from 'antd';

import ArticleForm from '@/components/artigosComponents/ArticleForm';
import ArticleList from '@/components/artigosComponents/ArticleList';
import ErpLayout from '@/components/admin/erpl4tout';
import {FormBg} from '@/components/formBg';

const { TabPane } = Tabs;

const ArticlesPage: React.FC = () => {
  return (
    <ErpLayout>
     
          <ArticleForm />
      

    </ErpLayout>

  );
};

export default ArticlesPage;
