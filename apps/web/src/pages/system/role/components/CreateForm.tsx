import { ModalForm, ProFormText, ProFormTextArea } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message, Tree } from 'antd';
import React, { useState } from 'react';
import { createRole, getSystemMenus } from '@/services/ant-design-pro/api';

interface CreateFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

/** 将后端菜单树转为 antd TreeData */
const toTreeData = (menus: API.MenuItem[]): any[] =>
  menus.map((menu) => ({
    key: String(menu.menuId),
    title: menu.menuName,
    children: menu.children?.length ? toTreeData(menu.children) : undefined,
  }));

const CreateForm: React.FC<CreateFormProps> = ({ open, onOpenChange, onSuccess }) => {
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const [checkedKeys, setCheckedKeys] = useState<number[]>([]);

  const { data: menuTree } = useQuery({
    queryKey: ['systemMenus'],
    queryFn: () => getSystemMenus(),
    enabled: open,
  });

  const mutation = useMutation({
    mutationFn: (values: API.CreateRoleParams) => createRole(values),
    onSuccess: () => {
      messageApi.success('创建成功');
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      onSuccess();
    },
  });

  return (
    <>
      {contextHolder}
      <ModalForm
        title="新增角色"
        open={open}
        onOpenChange={onOpenChange}
        modalProps={{ destroyOnClose: true }}
        onFinish={async (values) => {
          await mutation.mutateAsync({
            ...values,
            menuIds: checkedKeys.map(Number),
          } as API.CreateRoleParams);
          return true;
        }}
        onValuesChange={() => {}}
      >
        <ProFormText
          name="roleName"
          label="角色名称"
          rules={[{ required: true, message: '请输入角色名称' }]}
          placeholder="如：运营人员"
        />
        <ProFormText
          name="roleKey"
          label="角色标识"
          rules={[{ required: true, message: '请输入角色标识' }]}
          placeholder="如：operator"
        />
        <ProFormTextArea name="remark" label="备注" placeholder="请输入备注" />
        <div style={{ marginBottom: 8 }}>
          <strong>菜单权限</strong>
        </div>
        <Tree
          checkable
          defaultExpandAll
          treeData={toTreeData(menuTree || [])}
          checkedKeys={checkedKeys}
          onCheck={(keys: any) => {
            setCheckedKeys(Array.isArray(keys) ? keys : keys.checked);
          }}
          style={{ border: '1px solid #d9d9d9', borderRadius: 6, padding: 8, maxHeight: 300, overflow: 'auto' }}
        />
      </ModalForm>
    </>
  );
};

export default CreateForm;
