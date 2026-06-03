import { PlusOutlined } from '@ant-design/icons';
import { ActionType, PageContainer, ProColumns, ProTable } from '@ant-design/pro-components';
import { useAccess, useIntl } from '@umijs/max';
import { Button, message, Popconfirm, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getUsers,
  deleteUser,
} from '@/services/ant-design-pro/api';
import CreateForm from './components/CreateForm';
import UpdateForm from './components/UpdateForm';
import ResetPassword from './components/ResetPassword';

const UserManagement: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<API.UserItem | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const access = useAccess();
  const intl = useIntl();

  const deleteMutation = useMutation({
    mutationFn: (userid: string) => deleteUser(userid),
    onSuccess: () => {
      messageApi.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      actionRef.current?.reload();
    },
  });

  const columns: ProColumns<API.UserItem>[] = [
    {
      title: '用户名',
      dataIndex: 'username',
      fixed: 'left',
      width: 120,
    },
    {
      title: '昵称',
      dataIndex: 'nickname',
      width: 120,
      search: false,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      width: 130,
      search: false,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      width: 180,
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
        <Tag color={record.status === 1 ? 'green' : 'red'}>
          {record.status === 1 ? '正常' : '停用'}
        </Tag>
      ),
    },
    {
      title: '角色',
      dataIndex: 'roles',
      width: 150,
      search: false,
      render: (_, record) =>
        record.roles?.map((role) => (
          <Tag key={role.roleId} color="blue">
            {role.roleName}
          </Tag>
        )),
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
      width: 200,
      fixed: 'right',
      render: (_, record) => {
        // admin 账户不可操作
        if (record.username === 'admin') {
          return <span style={{ color: '#999' }}>管理员账户</span>;
        }
        return [
          access.permissions.includes('system:user:edit') && (
            <a
              key="edit"
              onClick={() => {
                setCurrentUser(record);
                setUpdateOpen(true);
              }}
            >
              编辑
            </a>
          ),
          access.permissions.includes('system:user:edit') && (
            <a
              key="reset"
              onClick={() => {
                setCurrentUser(record);
                setResetOpen(true);
              }}
            >
              重置密码
            </a>
          ),
          access.permissions.includes('system:user:remove') && (
            <Popconfirm
              key="delete"
              title="确认删除该用户？"
              onConfirm={() => deleteMutation.mutate(record.userId!)}
            >
              <a style={{ color: 'red' }}>删除</a>
            </Popconfirm>
          ),
        ];
      },
    },
  ];

  return (
    <PageContainer>
      {contextHolder}
      <ProTable<API.UserItem>
        headerTitle="用户管理"
        actionRef={actionRef}
        rowKey="userId"
        search={{ labelWidth: 120 }}
        request={async (params) => {
          const res = await getUsers({
            page: params.current,
            pageSize: params.pageSize,
            name: params.username,
            status: params.status,
          });
          return {
            data: res?.list || [],
            total: res?.total || 0,
            success: true,
          };
        }}
        columns={columns}
        scroll={{ x: 1200 }}
        toolBarRender={() =>
          access.permissions.includes('system:user:add')
            ? [
                <Button
                  key="create"
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => setCreateOpen(true)}
                >
                  新增用户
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
        currentUser={currentUser}
        onSuccess={() => actionRef.current?.reload()}
      />
      <ResetPassword
        open={resetOpen}
        onOpenChange={setResetOpen}
        currentUser={currentUser}
        onSuccess={() => actionRef.current?.reload()}
      />
    </PageContainer>
  );
};

export default UserManagement;
