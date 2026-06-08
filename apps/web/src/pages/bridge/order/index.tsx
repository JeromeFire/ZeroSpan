import { PageContainer, ProColumns, ProTable, ActionType } from '@ant-design/pro-components';
import React, { useRef } from 'react';
import { getOrderList, OrderItem } from './service';

const ORDER_STATUS_MAP: Record<number, { text: string; status: string }> = {
  0: { text: '待处理', status: 'Default' },
  1: { text: '已授权', status: 'Processing' },
  2: { text: '燃烧中', status: 'Processing' },
  3: { text: '已燃烧', status: 'Processing' },
  4: { text: '等待证明', status: 'Warning' },
  5: { text: '已铸造', status: 'Processing' },
  6: { text: '已完成', status: 'Success' },
  9: { text: '失败', status: 'Error' },
};

const OrderManagement: React.FC = () => {
  const actionRef = useRef<ActionType>();

  const columns: ProColumns<OrderItem>[] = [
    {
      title: '订单编号',
      dataIndex: 'orderNo',
      width: 180,
      copyable: true,
      fieldProps: { placeholder: '请输入订单编号' },
    },
    {
      title: '用户地址',
      dataIndex: 'userAddress',
      width: 180,
      ellipsis: true,
      copyable: true,
      fieldProps: { placeholder: '请输入用户钱包地址' },
    },
    {
      title: 'From 链',
      dataIndex: 'fromChainName',
      width: 120,
      search: false,
    },
    {
      title: 'To 链',
      dataIndex: 'toChainName',
      width: 120,
      search: false,
    },
    {
      title: '金额',
      width: 140,
      search: false,
      render: (_, record) => (
        <span>
          {record.amountDisplay} {record.symbol}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      valueType: 'select',
      valueEnum: {
        0: { text: '待处理' },
        1: { text: '已授权' },
        2: { text: '燃烧中' },
        3: { text: '已燃烧' },
        4: { text: '等待证明' },
        5: { text: '已铸造' },
        6: { text: '已完成' },
        9: { text: '失败' },
      },
      render: (_, record) => {
        const info = ORDER_STATUS_MAP[record.status] || { text: '未知', status: 'Default' };
        return <span style={{ color: info.status === 'Success' ? '#52c41a' : info.status === 'Error' ? '#ff4d4f' : info.status === 'Warning' ? '#faad14' : '#1677ff' }}>{info.text}</span>;
      },
    },
    {
      title: 'Gas 费',
      dataIndex: 'gasFee',
      width: 100,
      search: false,
      render: (_, record) => (record.gasFee ? `$${record.gasFee}` : '-'),
    },
    {
      title: '源交易',
      dataIndex: 'fromTxHash',
      width: 120,
      search: false,
      render: (_, record) =>
        record.fromTxHash ? (
          <a
            href={`https://etherscan.io/tx/${record.fromTxHash}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {record.fromTxHash.slice(0, 8)}...
          </a>
        ) : (
          '-'
        ),
    },
    {
      title: '目标交易',
      dataIndex: 'toTxHash',
      width: 120,
      search: false,
      render: (_, record) =>
        record.toTxHash ? (
          <a
            href={`https://etherscan.io/tx/${record.toTxHash}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {record.toTxHash.slice(0, 8)}...
          </a>
        ) : (
          '-'
        ),
    },
    {
      title: '错误信息',
      dataIndex: 'errorMessage',
      width: 200,
      search: false,
      ellipsis: true,
      render: (_, record) =>
        record.status === 9 && record.errorMessage ? (
          <span style={{ color: '#ff4d4f' }}>{record.errorMessage}</span>
        ) : (
          '-'
        ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 180,
      valueType: 'dateTime',
      search: false,
      sorter: true,
    },
  ];

  return (
    <PageContainer>
      <ProTable<OrderItem>
        headerTitle="订单管理"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 120 }}
        request={async (params) => {
          const res = await getOrderList({
            page: params.current,
            pageSize: params.pageSize,
            userAddress: params.userAddress,
            status: params.status !== undefined ? Number(params.status) : undefined,
          });
          return {
            data: res?.list || [],
            total: res?.total || 0,
            success: true,
          };
        }}
        columns={columns}
        scroll={{ x: 1800 }}
        toolBarRender={false}
      />
    </PageContainer>
  );
};

export default OrderManagement;
