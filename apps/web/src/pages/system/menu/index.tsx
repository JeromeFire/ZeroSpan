import { PlusOutlined } from '@ant-design/icons';
import { ActionType, PageContainer, ProColumns, ProTable } from '@ant-design/pro-components';
import { useAccess } from '@umijs/max';
import { Button, message, Popconfirm, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getSystemMenus, deleteMenu } from '@/services/ant-design-pro/api';
import CreateForm from './components/CreateForm';
import UpdateForm from './components/UpdateForm';

const menuTypeMap: Record<string, { text: string; color: string }> = {
  M: { text: '目录', color: 'blue' },
  C: { text: '菜单', color: 'green' },
  F: { text: '按钮', color: 'orange' },
};

const MenuManagement: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [currentMenu, setCurrentMenu] = useState<API.MenuItem | null>(null);
  const [parentId, setParentId] = useState<number>(0);
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const access = useAccess();

  const deleteMutation = useMutation({
    mutationFn: (menuId: number) => deleteMenu(menuId),
    onSuccess: () => {
      messageApi.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['systemMenus'] });
      actionRef.current?.reload();
    },
  });

  const columns: ProColumns<API.MenuItem>[] = [
    {
      title: '菜单名称',
      dataIndex: 'menuName',
      width: 200,
    },
    {
      title: '图标',
      dataIndex: 'icon',
      width: 120,
      search: false,
    },
    {
      title: '类型',
      dataIndex: 'menuType',
      width: 80,
      render: (_, record) => {
        const type = menuTypeMap[record.menuType || 'M'];
        return <Tag color={type.color}>{type.text}</Tag>;
      },
    },
    {
      title: '排序',
      dataIndex: 'orderNum',
      width: 80,
      search: false,
    },
    {
      title: '权限标识',
      dataIndex: 'permission',
      width: 180,
      search: false,
      ellipsis: true,
    },
    {
      title: '组件路径',
      dataIndex: 'component',
      width: 200,
      search: false,
      ellipsis: true,
    },
    {
      title: '路由路径',
      dataIndex: 'path',
      width: 180,
      search: false,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      render: (_, record) => (
        <Tag color={record.status === 1 ? 'green' : 'red'}>
          {record.status === 1 ? '正常' : '停用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      valueType: 'option',
      width: 220,
      fixed: 'right',
      render: (_, record) => [
        access.permissions.includes('system:menu:edit') && (
          <a
            key="edit"
            onClick={() => {
              setCurrentMenu(record);
              setUpdateOpen(true);
            }}
          >
            编辑
          </a>
        ),
        access.permissions.includes('system:menu:add') && (
          <a
            key="add-child"
            onClick={() => {
              setParentId(record.menuId!);
              setCreateOpen(true);
            }}
          >
            添加子菜单
          </a>
        ),
        access.permissions.includes('system:menu:remove') && (
          <Popconfirm
            key="delete"
            title="确认删除该菜单？如有子菜单需先删除子菜单"
            onConfirm={() => deleteMutation.mutate(record.menuId!)}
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
      <ProTable<API.MenuItem>
        headerTitle="菜单管理"
        actionRef={actionRef}
        rowKey="menuId"
        search={false}
        request={async () => {
          const data = await getSystemMenus();
          return {
            data: data || [],
            success: true,
          };
        }}
        columns={columns}
        pagination={false}
        expandable={{ defaultExpandAllRows: true }}
        toolBarRender={() =>
          access.permissions.includes('system:menu:add')
            ? [
                <Button
                  key="create"
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => {
                    setParentId(0);
                    setCreateOpen(true);
                  }}
                >
                  新增菜单
                </Button>,
              ]
            : []
        }
      />

      <CreateForm
        open={createOpen}
        onOpenChange={setCreateOpen}
        parentId={parentId}
        menuTree={[]}
        onSuccess={() => actionRef.current?.reload()}
      />
      <UpdateForm
        open={updateOpen}
        onOpenChange={setUpdateOpen}
        currentMenu={currentMenu}
        menuTree={[]}
        onSuccess={() => actionRef.current?.reload()}
      />
    </PageContainer>
  );
};

export default MenuManagement;
