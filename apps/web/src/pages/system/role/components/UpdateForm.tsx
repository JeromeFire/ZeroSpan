import { ModalForm, ProFormText, ProFormTextArea } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message, Tree } from 'antd';
import React, { useEffect, useState } from 'react';
import { updateRole, getSystemMenus, getRoleMenus } from '@/services/ant-design-pro/api';

interface UpdateFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRole: API.RoleItem | null;
  onSuccess: () => void;
}

const toTreeData = (menus: API.MenuItem[]): any[] =>
  menus.map((menu) => ({
    key: String(menu.menuId),
    title: menu.menuName,
    children: menu.children?.length ? toTreeData(menu.children) : undefined,
  }));

const UpdateForm: React.FC<UpdateFormProps> = ({ open, onOpenChange, currentRole, onSuccess }) => {
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const [checkedKeys, setCheckedKeys] = useState<number[]>([]);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (open) {
      setFormKey((k) => k + 1);
      setCheckedKeys((currentRole?.menuIds || []).map(String));
    }
  }, [open, currentRole]);

  const { data: menuTree } = useQuery({
    queryKey: ['systemMenus'],
    queryFn: () => getSystemMenus(),
    enabled: open,
  });

  const mutation = useMutation({
    mutationFn: (values: API.UpdateRoleParams) =>
      updateRole(currentRole!.roleId!, values),
    onSuccess: () => {
      messageApi.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      onSuccess();
    },
  });

  return (
    <>
      {contextHolder}
      <ModalForm
        key={formKey}
        title="编辑角色"
        open={open}
        onOpenChange={onOpenChange}
        modalProps={{ destroyOnClose: true }}
        initialValues={currentRole ? {
          roleName: currentRole.roleName,
          roleKey: currentRole.roleKey,
          remark: currentRole.remark,
        } : undefined}
        onFinish={async (values) => {
          await mutation.mutateAsync({
            ...values,
            menuIds: checkedKeys.map(Number),
          } as API.UpdateRoleParams);
          return true;
        }}
      >
        <ProFormText
          name="roleName"
          label="角色名称"
          rules={[{ required: true, message: '请输入角色名称' }]}
        />
        <ProFormText
          name="roleKey"
          label="角色标识"
          rules={[{ required: true, message: '请输入角色标识' }]}
        />
        <ProFormTextArea name="remark" label="备注" />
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

export default UpdateForm;
