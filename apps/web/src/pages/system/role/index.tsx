import { PlusOutlined } from '@ant-design/icons';
import { ActionType, PageContainer, ProColumns, ProTable } from '@ant-design/pro-components';
import { useAccess } from '@umijs/max';
import { Button, message, Popconfirm, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getRoles, deleteRole } from '@/services/ant-design-pro/api';
import CreateForm from './components/CreateForm';
import UpdateForm from './components/UpdateForm';

const RoleManagement: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [currentRole, setCurrentRole] = useState<API.RoleItem | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const access = useAccess();

  const deleteMutation = useMutation({
    mutationFn: (roleId: number) => deleteRole(roleId),
    onSuccess: () => {
      messageApi.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      actionRef.current?.reload();
    },
  });

  const columns: ProColumns<API.RoleItem>[] = [
    {
      title: '角色名称',
      dataIndex: 'roleName',
      width: 150,
    },
    {
      title: '角色标识',
      dataIndex: 'roleKey',
      width: 150,
      render: (_, record) => <Tag>{record.roleKey}</Tag>,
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
        <Tag color={record.status === 1 ? 'green' : 'red'}>
          {record.status === 1 ? '正常' : '停用'}
        </Tag>
      ),
    },
    {
      title: '备注',
      dataIndex: 'remark',
      width: 200,
      search: false,
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      width: 170,
      search: false,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 150,
      fixed: 'right',
      render: (_, record) => [
        access.permissions.includes('system:role:edit') && (
          <a
            key="edit"
            onClick={() => {
              setCurrentRole(record);
              setUpdateOpen(true);
            }}
          >
            编辑
          </a>
        ),
        access.permissions.includes('system:role:remove') && (
          <Popconfirm
            key="delete"
            title="确认删除该角色？"
            onConfirm={() => deleteMutation.mutate(record.roleId!)}
          >
            <a style={{ color: 'red' }}>删除</a>
          </Popconfirm>
        ),
      ],
    },
  ];

  return (
    <PageContainer>
      {contextHolder}
      <ProTable<API.RoleItem>
        headerTitle="角色管理"
        actionRef={actionRef}
        rowKey="roleId"
        search={false}
        request={async (params) => {
          const res = await getRoles({
            page: params.current,
            pageSize: params.pageSize,
          });
          return {
            data: res?.list || [],
            total: res?.total || 0,
            success: true,
          };
        }}
        columns={columns}
        toolBarRender={() =>
          access.permissions.includes('system:role:add')
            ? [
                <Button
                  key="create"
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => setCreateOpen(true)}
                >
                  新增角色
                </Button>,
              ]
            : []
        }
      />

      <CreateForm
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={() => actionRef.current?.reload()}
      />
      <UpdateForm
        open={updateOpen}
        onOpenChange={setUpdateOpen}
        currentRole={currentRole}
        onSuccess={() => actionRef.current?.reload()}
      />
    </PageContainer>
  );
};

export default RoleManagement;
