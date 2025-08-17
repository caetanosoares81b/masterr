import React from 'react';
import { Spin } from 'antd';
import 'antd/dist/reset.css';

const LoadingSpinner = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <Spin size="large" />
  </div>
);

export default LoadingSpinner;
