import { ModalForm, ProFormDigit, ProFormRadio, ProFormSelect, ProFormText, ProFormTextArea, ProFormTreeSelect } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import React, { useState } from 'react';
import { createMenu, getSystemMenus } from '@/services/ant-design-pro/api';

interface CreateFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parentId?: number;
  menuTree: API.MenuItem[];
  onSuccess: () => void;
}

const toTreeSelectData = (menus: API.MenuItem[], excludeId?: number): any[] =>
  menus
    .filter((m) => m.menuId !== excludeId)
    .map((menu) => ({
      value: menu.menuId,
      title: menu.menuName,
      children: menu.children?.length ? toTreeSelectData(menu.children, excludeId) : undefined,
    }));

const CreateForm: React.FC<CreateFormProps> = ({ open, onOpenChange, parentId = 0, onSuccess }) => {
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const [menuType, setMenuType] = useState<string>('M');

  const { data: menuTree } = useQuery({
    queryKey: ['systemMenus'],
    queryFn: () => getSystemMenus(),
    enabled: open,
  });

  const mutation = useMutation({
    mutationFn: (values: API.CreateMenuParams) => createMenu(values),
    onSuccess: () => {
      messageApi.success('创建成功');
      queryClient.invalidateQueries({ queryKey: ['systemMenus'] });
      onSuccess();
    },
  });

  return (
    <>
      {contextHolder}
      <ModalForm
        title="新增菜单"
        open={open}
        onOpenChange={onOpenChange}
        modalProps={{ destroyOnClose: true }}
        initialValues={{ parentId, menuType: 'M', orderNum: 0, status: 1 }}
        onFinish={async (values) => {
          await mutation.mutateAsync(values as API.CreateMenuParams);
          return true;
        }}
      >
        <ProFormTreeSelect
          name="parentId"
          label="上级菜单"
          placeholder="选择上级菜单（不选则为顶级）"
          allowClear
          fieldProps={{
            treeData: toTreeSelectData(menuTree || []),
            treeDefaultExpandAll: true,
          }}
        />
        <ProFormRadio.Group
          name="menuType"
          label="菜单类型"
          options={[
            { label: '目录', value: 'M' },
            { label: '菜单', value: 'C' },
            { label: '按钮', value: 'F' },
          ]}
          fieldProps={{
            onChange: (e: any) => setMenuType(e.target.value),
          }}
        />
        <ProFormText
          name="menuName"
          label="菜单名称"
          rules={[{ required: true, message: '请输入菜单名称' }]}
          placeholder="请输入菜单名称"
        />
        <ProFormDigit name="orderNum" label="排序" min={0} initialValue={0} />
        {menuType !== 'F' && (
          <>
            <ProFormText name="icon" label="图标" placeholder="如：SettingOutlined" />
            <ProFormText name="path" label="路由路径" placeholder="如：/system/user" />
          </>
        )}
        {menuType === 'C' && (
          <ProFormText name="component" label="组件路径" placeholder="如：@/pages/system/user" />
        )}
        {menuType === 'F' && (
          <ProFormText name="permission" label="权限标识" placeholder="如：system:user:add" />
        )}
        <ProFormSelect
          name="status"
          label="状态"
          options={[
            { label: '正常', value: 1 },
            { label: '停用', value: 0 },
          ]}
        />
        <ProFormTextArea name="remark" label="备注" />
      </ModalForm>
    </>
  );
};

export default CreateForm;
