// components/Preloader.tsx
import React from 'react';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

const antIcon = <LoadingOutlined style={{ fontSize: 24 }} spin />;

const Preloader: React.FC = () => (
  <div className="preloader">
    <Spin indicator={antIcon} />
    <style jsx>{`
      .preloader {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.75);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
      }
    `}</style>
  </div>
);

export default Preloader;
