import { ModalForm, ProFormText } from '@ant-design/pro-components';
import { useMutation } from '@tanstack/react-query';
import { message } from 'antd';
import React from 'react';
import { resetPassword } from '@/services/ant-design-pro/api';

interface ResetPasswordProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentUser: API.UserItem | null;
  onSuccess: () => void;
}

const ResetPassword: React.FC<ResetPasswordProps> = ({
  open,
  onOpenChange,
  currentUser,
  onSuccess,
}) => {
  const [messageApi, contextHolder] = message.useMessage();

  const mutation = useMutation({
    mutationFn: (newPassword: string) =>
      resetPassword(currentUser!.userId!, { newPassword }),
    onSuccess: () => {
      messageApi.success('密码重置成功');
      onSuccess();
    },
  });

  return (
    <>
      {contextHolder}
      <ModalForm
        title={`重置密码 - ${currentUser?.username || ''}`}
        open={open}
        onOpenChange={onOpenChange}
        modalProps={{ destroyOnClose: true }}
        onFinish={async (values) => {
          await mutation.mutateAsync(values.newPassword);
          return true;
        }}
      >
        <ProFormText.Password
          name="newPassword"
          label="新密码"
          rules={[
            { required: true, message: '请输入新密码' },
            { min: 6, message: '密码长度不能小于6位' },
          ]}
          placeholder="请输入新密码"
        />
      </ModalForm>
    </>
  );
};

export default ResetPassword;
