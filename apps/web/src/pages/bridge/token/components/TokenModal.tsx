import {
  ModalForm,
  ProFormDigit,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-components';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import React, { useEffect } from 'react';
import { createToken, updateToken, TokenItem } from '../service';

interface TokenModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRecord: TokenItem | null;
  isEdit: boolean;
  onSuccess: () => void;
}

const TokenModal: React.FC<TokenModalProps> = ({
  open,
  onOpenChange,
  currentRecord,
  isEdit,
  onSuccess,
}) => {
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const [formKey, setFormKey] = React.useState(0);

  useEffect(() => {
    if (open) setFormKey((k) => k + 1);
  }, [open]);

  const createMutation = useMutation({
    mutationFn: (values: Partial<TokenItem>) => createToken(values),
    onSuccess: () => {
      messageApi.success('创建成功');
      queryClient.invalidateQueries({ queryKey: ['tokens'] });
      onSuccess();
    },
  });

  const updateMutation = useMutation({
    mutationFn: (values: Partial<TokenItem>) => updateToken(currentRecord!.id!, values),
    onSuccess: () => {
      messageApi.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['tokens'] });
      onSuccess();
    },
  });

  const initialValues = isEdit && currentRecord
    ? {
        chainId: currentRecord.chainId,
        chainName: currentRecord.chainName,
        symbol: currentRecord.symbol,
        aliasName: currentRecord.aliasName,
        address: currentRecord.address,
        decimals: currentRecord.decimals,
        icon: currentRecord.icon,
        onChainName: currentRecord.onChainName,
        status: currentRecord.status,
      }
    : { status: 1 };

  return (
    <>
      {contextHolder}
      <ModalForm
        key={formKey}
        title={isEdit ? '编辑 Token' : '新增 Token'}
        open={open}
        onOpenChange={onOpenChange}
        modalProps={{ destroyOnClose: true }}
        initialValues={initialValues}
        onFinish={async (values) => {
          if (isEdit) {
            await updateMutation.mutateAsync(values as Partial<TokenItem>);
          } else {
            await createMutation.mutateAsync(values as Partial<TokenItem>);
          }
          return true;
        }}
      >
        <ProFormDigit
          name="chainId"
          label="Chain ID"
          rules={[{ required: true, message: '请输入 Chain ID' }]}
          placeholder="请输入 Chain ID"
          fieldProps={{ precision: 0 }}
        />
        <ProFormText
          name="chainName"
          label="Chain 名称"
          placeholder="请输入 Chain 名称"
        />
        <ProFormText
          name="symbol"
          label="Symbol"
          rules={[{ required: true, message: '请输入 Symbol' }]}
          placeholder="请输入 Symbol"
        />
        <ProFormText
          name="aliasName"
          label="别名"
          placeholder="请输入别名"
        />
        <ProFormText
          name="address"
          label="合约地址"
          rules={[{ required: true, message: '请输入合约地址' }]}
          placeholder="请输入合约地址"
        />
        <ProFormDigit
          name="decimals"
          label="精度 (Decimals)"
          rules={[{ required: true, message: '请输入精度' }]}
          placeholder="请输入精度"
          fieldProps={{ precision: 0, min: 0 }}
        />
        <ProFormText
          name="icon"
          label="Icon URL"
          placeholder="请输入 Icon 图片链接"
        />
        <ProFormText
          name="onChainName"
          label="链上名称"
          placeholder="请输入链上名称"
        />
        <ProFormSelect
          name="status"
          label="状态"
          options={[
            { label: '正常', value: 1 },
            { label: '停用', value: 0 },
          ]}
        />
      </ModalForm>
    </>
  );
};

export default TokenModal;
