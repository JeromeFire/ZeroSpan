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
import { Button, Image, message, Popconfirm } from 'antd';
import React, { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getChains,
  deleteChain,
  importChains,
  downloadChainTemplate,
  ChainItem,
} from './service';
import ChainModal from './components/ChainModal';

const ChainManagement: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<ChainItem | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const intl = useIntl();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const deleteMutation = useMutation({
    mutationFn: (chainId: number) => deleteChain(chainId),
    onSuccess: () => {
      messageApi.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['chains'] });
      actionRef.current?.reload();
    },
  });

  const handleAdd = () => {
    setIsEdit(false);
    setCurrentRecord(null);
    setModalOpen(true);
  };

  const handleEdit = (record: ChainItem) => {
    setIsEdit(true);
    setCurrentRecord(record);
    setModalOpen(true);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importChains(file);
      messageApi.success('导入成功');
      actionRef.current?.reload();
    } catch {
      messageApi.error('导入失败');
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const res = await downloadChainTemplate();
      const url = window.URL.createObjectURL(new Blob([res as any]));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'chain_template.xlsx';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      messageApi.error('下载模板失败');
    }
  };

  const columns: ProColumns<ChainItem>[] = [
    {
      title: 'Chain ID',
      dataIndex: 'chainId',
      width: 100,
    },
    {
      title: '名称',
      dataIndex: 'name',
      width: 120,
    },
    {
      title: '别名',
      dataIndex: 'aliasName',
      width: 120,
      search: false,
    },
    {
      title: '网络代码',
      dataIndex: 'netCode',
      width: 100,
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
      title: '区块浏览器',
      dataIndex: 'explorer',
      width: 200,
      search: false,
      ellipsis: true,
      render: (_, record) =>
        record.explorer ? (
          <a href={record.explorer} target="_blank" rel="noopener noreferrer">
            {record.explorer}
          </a>
        ) : (
          '-'
        ),
    },
    {
      title: '充值合约',
      dataIndex: 'depositContract',
      width: 200,
      search: false,
      ellipsis: true,
    },
    {
      title: 'CCTP1',
      dataIndex: 'cctp1',
      width: 180,
      search: false,
      ellipsis: true,
    },
    {
      title: 'CCTP2',
      dataIndex: 'cctp2',
      width: 180,
      search: false,
      ellipsis: true,
    },
    {
      title: 'Domain',
      dataIndex: 'domain',
      width: 150,
      search: false,
      ellipsis: true,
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
          title="确认删除该 Chain？"
          onConfirm={() => deleteMutation.mutate(record.chainId!)}
        >
          <a style={{ color: 'red' }}>删除</a>
        </Popconfirm>,
      ],
    },
  ];

  return (
    <PageContainer>
      {contextHolder}
      <ProTable<ChainItem>
        headerTitle="Chain 管理"
        actionRef={actionRef}
        rowKey="chainId"
        search={{ labelWidth: 120 }}
        request={async (params) => {
          const res = await getChains({
            page: params.current,
            pageSize: params.pageSize,
            name: params.name,
          });
          return {
            data: res?.list || [],
            total: res?.total || 0,
            success: true,
          };
        }}
        columns={columns}
        scroll={{ x: 1800 }}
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
            新增 Chain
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

      <ChainModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        currentRecord={currentRecord}
        isEdit={isEdit}
        onSuccess={() => actionRef.current?.reload()}
      />
    </PageContainer>
  );
};

export default ChainManagement;
