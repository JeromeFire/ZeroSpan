import {
  ModalForm,
  ProFormDigit,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-components';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import React, { useEffect } from 'react';
import { createChain, updateChain, ChainItem } from '../service';

interface ChainModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRecord: ChainItem | null;
  isEdit: boolean;
  onSuccess: () => void;
}

const ChainModal: React.FC<ChainModalProps> = ({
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
    mutationFn: (values: Partial<ChainItem>) => createChain(values),
    onSuccess: () => {
      messageApi.success('创建成功');
      queryClient.invalidateQueries({ queryKey: ['chains'] });
      onSuccess();
    },
  });

  const updateMutation = useMutation({
    mutationFn: (values: Partial<ChainItem>) => updateChain(currentRecord!.chainId!, values),
    onSuccess: () => {
      messageApi.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['chains'] });
      onSuccess();
    },
  });

  const initialValues = isEdit && currentRecord
    ? {
        chainId: currentRecord.chainId,
        name: currentRecord.name,
        aliasName: currentRecord.aliasName,
        netCode: currentRecord.netCode,
        icon: currentRecord.icon,
        explorer: currentRecord.explorer,
        depositContract: currentRecord.depositContract,
        cctp1: currentRecord.cctp1,
        cctp2: currentRecord.cctp2,
        domain: currentRecord.domain,
        status: currentRecord.status,
      }
    : { status: 1 };

  return (
    <>
      {contextHolder}
      <ModalForm
        key={formKey}
        title={isEdit ? '编辑 Chain' : '新增 Chain'}
        open={open}
        onOpenChange={onOpenChange}
        modalProps={{ destroyOnClose: true }}
        initialValues={initialValues}
        onFinish={async (values) => {
          if (isEdit) {
            await updateMutation.mutateAsync(values as Partial<ChainItem>);
          } else {
            await createMutation.mutateAsync(values as Partial<ChainItem>);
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
          disabled={isEdit}
        />
        <ProFormText
          name="name"
          label="名称"
          rules={[{ required: true, message: '请输入名称' }]}
          placeholder="请输入名称"
        />
        <ProFormText
          name="aliasName"
          label="别名"
          placeholder="请输入别名"
        />
        <ProFormDigit
          name="netCode"
          label="网络代码 (Net Code)"
          placeholder="请输入网络代码"
          fieldProps={{ precision: 0 }}
        />
        <ProFormText
          name="icon"
          label="Icon URL"
          placeholder="请输入 Icon 图片链接"
        />
        <ProFormText
          name="explorer"
          label="区块浏览器"
          placeholder="请输入区块浏览器链接"
        />
        <ProFormText
          name="depositContract"
          label="充值合约"
          placeholder="请输入充值合约地址"
        />
        <ProFormText
          name="cctp1"
          label="CCTP1"
          placeholder="请输入 CCTP1 地址"
        />
        <ProFormText
          name="cctp2"
          label="CCTP2"
          placeholder="请输入 CCTP2 地址"
        />
        <ProFormText
          name="domain"
          label="Domain"
          placeholder="请输入 Domain"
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

export default ChainModal;
