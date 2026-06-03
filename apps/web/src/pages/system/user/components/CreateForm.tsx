import { ModalForm, ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import React from 'react';
import { createUser, getRoles } from '@/services/ant-design-pro/api';

interface CreateFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const CreateForm: React.FC<CreateFormProps> = ({ open, onOpenChange, onSuccess }) => {
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();

  const { data: rolesData } = useQuery({
    queryKey: ['roles'],
    queryFn: () => getRoles({ page: 1, pageSize: 100 }),
    enabled: open,
  });

  const roleOptions = (rolesData?.list || []).map((r) => ({
    label: r.roleName,
    value: r.roleId,
  }));

  // 找到 "user" 角色的 ID 作为默认值
  const defaultRoleId = rolesData?.list?.find((r) => r.roleKey === 'user')?.roleId;

  const mutation = useMutation({
    mutationFn: (values: API.CreateUserParams) => createUser(values),
    onSuccess: () => {
      messageApi.success('创建成功');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      onSuccess();
    },
  });

  return (
    <>
      {contextHolder}
      <ModalForm
        title="新增用户"
        open={open}
        onOpenChange={onOpenChange}
        modalProps={{ destroyOnClose: true }}
        initialValues={defaultRoleId ? { roleIds: [defaultRoleId] } : undefined}
        onFinish={async (values) => {
          await mutation.mutateAsync(values as API.CreateUserParams);
          return true;
        }}
      >
        <ProFormText
          name="username"
          label="用户名"
          rules={[{ required: true, message: '请输入用户名' }]}
          placeholder="请输入用户名"
        />
        <ProFormText.Password
          name="password"
          label="密码"
          rules={[
            { required: true, message: '请输入密码' },
            { min: 6, message: '密码长度不能小于6位' },
          ]}
          placeholder="请输入密码"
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
          rules={[{ required: true, message: '请选择角色' }]}
        />
        <ProFormSelect
          name="status"
          label="状态"
          initialValue={1}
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

export default CreateForm;
