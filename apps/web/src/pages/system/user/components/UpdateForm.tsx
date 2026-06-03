import { ModalForm, ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import React, { useEffect } from 'react';
import { updateUser, getRoles } from '@/services/ant-design-pro/api';

interface UpdateFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentUser: API.UserItem | null;
  onSuccess: () => void;
}

const UpdateForm: React.FC<UpdateFormProps> = ({ open, onOpenChange, currentUser, onSuccess }) => {
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const [formKey, setFormKey] = React.useState(0);

  useEffect(() => {
    if (open) setFormKey((k) => k + 1);
  }, [open]);

  const { data: rolesData } = useQuery({
    queryKey: ['roles'],
    queryFn: () => getRoles({ page: 1, pageSize: 100 }),
    enabled: open,
  });

  // 合并 API 返回的角色列表 + 当前用户已有的角色（兜底，防止 API 未返回时显示 ID）
  const roleOptions = React.useMemo(() => {
    const apiRoles = (rolesData?.list || []).map((r) => ({
      label: r.roleName!,
      value: r.roleId!,
    }));
    if (apiRoles.length > 0) return apiRoles;

    // API 还没返回，用 currentUser.roles 兜底
    return (currentUser?.roles || []).map((r) => ({
      label: r.roleName!,
      value: r.roleId!,
    }));
  }, [rolesData, currentUser]);

  const currentRoleIds = currentUser?.roles?.map((r) => r.roleId) || [];

  const mutation = useMutation({
    mutationFn: (values: API.UpdateUserParams) =>
      updateUser(currentUser!.userId!, values),
    onSuccess: () => {
      messageApi.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      onSuccess();
    },
  });

  return (
    <>
      {contextHolder}
      <ModalForm
        key={formKey}
        title="编辑用户"
        open={open}
        onOpenChange={onOpenChange}
        modalProps={{ destroyOnClose: true }}
        initialValues={currentUser ? {
          username: currentUser.username,
          nickname: currentUser.nickname,
          email: currentUser.email,
          phone: currentUser.phone,
          status: currentUser.status,
          remark: currentUser.remark,
          roleIds: currentRoleIds,
        } : undefined}
        onFinish={async (values) => {
          await mutation.mutateAsync(values as API.UpdateUserParams);
          return true;
        }}
      >
        <ProFormText
          name="username"
          label="用户名"
          disabled
        />
        <ProFormText name="nickname" label="昵称" placeholder="请输入昵称" />
        <ProFormText name="email" label="邮箱" placeholder="请输入邮箱" />
        <ProFormText name="phone" label="手机号" placeholder="请输入手机号" />
        <ProFormSelect
          name="roleIds"
          label="角色"
          mode="multiple"
          options={roleOptions}
          placeholder="请选择角色"
        />
        <ProFormSelect
          name="status"
          label="状态"
          options={[
            { label: '正常', value: 1 },
            { label: '停用', value: 0 },
          ]}
        />
        <ProFormTextArea name="remark" label="备注" placeholder="请输入备注" />
      </ModalForm>
    </>
  );
};

export default UpdateForm;
