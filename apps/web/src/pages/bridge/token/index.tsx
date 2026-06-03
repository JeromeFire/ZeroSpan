import {
  DownloadOutlined,
  PlusOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  ActionType,
  PageContainer,
  ProColumns,
  ProTable,
} from '@ant-design/pro-components';
import { useIntl } from '@umijs/max';
import { Button, Image, message, Popconfirm, Space } from 'antd';
import React, { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getTokens,
  deleteToken,
  importTokens,
  downloadTokenTemplate,
  TokenItem,
} from './service';
import TokenModal from './components/TokenModal';

const TokenManagement: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<TokenItem | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const intl = useIntl();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteToken(id),
    onSuccess: () => {
      messageApi.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['tokens'] });
      actionRef.current?.reload();
    },
  });

  const handleAdd = () => {
    setIsEdit(false);
    setCurrentRecord(null);
    setModalOpen(true);
  };

  const handleEdit = (record: TokenItem) => {
    setIsEdit(true);
    setCurrentRecord(record);
    setModalOpen(true);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importTokens(file);
      messageApi.success('导入成功');
      actionRef.current?.reload();
    } catch {
      messageApi.error('导入失败');
    }
    // 重置 input 以便重复选择同一文件
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const res = await downloadTokenTemplate();
      const url = window.URL.createObjectURL(new Blob([res as any]));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'token_template.xlsx';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      messageApi.error('下载模板失败');
    }
  };

  const columns: ProColumns<TokenItem>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80,
      search: false,
      hideInTable: false,
    },
    {
      title: 'Chain ID',
      dataIndex: 'chainId',
      width: 100,
      valueType: 'digit',
      fieldProps: { precision: 0 },
    },
    {
      title: 'Chain 名称',
      dataIndex: 'chainName',
      width: 120,
      search: false,
    },
    {
      title: 'Symbol',
      dataIndex: 'symbol',
      width: 100,
    },
    {
      title: '别名',
      dataIndex: 'aliasName',
      width: 120,
      search: false,
    },
    {
      title: '合约地址',
      dataIndex: 'address',
      width: 200,
      search: false,
      ellipsis: true,
    },
    {
      title: '精度',
      dataIndex: 'decimals',
      width: 80,
      search: false,
    },
    {
      title: 'Icon',
      dataIndex: 'icon',
      width: 80,
      search: false,
      render: (_, record) =>
        record.icon ? (
          <Image src={record.icon} width={32} height={32} style={{ borderRadius: 4 }} />
        ) : (
          '-'
        ),
    },
    {
      title: '链上名称',
      dataIndex: 'onChainName',
      width: 120,
      search: false,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      valueType: 'select',
      valueEnum: {
        0: { text: '停用', status: 'Error' },
        1: { text: '正常', status: 'Success' },
      },
      render: (_, record) => (
        <span style={{ color: record.status === 1 ? '#52c41a' : '#ff4d4f' }}>
          {record.status === 1 ? '正常' : '停用'}
        </span>
      ),
    },
    {
      title: '操作',
      valueType: 'option',
      width: 150,
      fixed: 'right',
      render: (_, record) => [
        <a key="edit" onClick={() => handleEdit(record)}>
          编辑
        </a>,
        <Popconfirm
          key="delete"
          title="确认删除该 Token？"
          onConfirm={() => deleteMutation.mutate(record.id!)}
        >
          <a style={{ color: 'red' }}>删除</a>
        </Popconfirm>,
      ],
    },
  ];

  return (
    <PageContainer>
      {contextHolder}
      <ProTable<TokenItem>
        headerTitle="Token 管理"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 120 }}
        request={async (params) => {
          const res = await getTokens({
            page: params.current,
            pageSize: params.pageSize,
            symbol: params.symbol,
            chainId: params.chainId,
          });
          return {
            data: res?.list || [],
            total: res?.total || 0,
            success: true,
          };
        }}
        columns={columns}
        scroll={{ x: 1500 }}
        toolBarRender={() => [
          <Button
            key="template"
            icon={<DownloadOutlined />}
            onClick={handleDownloadTemplate}
          >
            下载模板
          </Button>,
          <Button
            key="import"
            icon={<UploadOutlined />}
            onClick={() => fileInputRef.current?.click()}
          >
            批量导入
          </Button>,
          <Button
            key="create"
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            新增 Token
          </Button>,
          <input
            key="fileInput"
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            style={{ display: 'none' }}
            onChange={handleImport}
          />,
        ]}
      />

      <TokenModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        currentRecord={currentRecord}
        isEdit={isEdit}
        onSuccess={() => actionRef.current?.reload()}
      />
    </PageContainer>
  );
};

export default TokenManagement;
