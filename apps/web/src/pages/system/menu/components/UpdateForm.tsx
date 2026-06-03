import { ModalForm, ProFormDigit, ProFormRadio, ProFormSelect, ProFormText, ProFormTextArea, ProFormTreeSelect } from '@ant-design/pro-components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import React, { useEffect, useState } from 'react';
import { updateMenu, getSystemMenus } from '@/services/ant-design-pro/api';

interface UpdateFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentMenu: API.MenuItem | null;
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

const UpdateForm: React.FC<UpdateFormProps> = ({ open, onOpenChange, currentMenu, onSuccess }) => {
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const [menuType, setMenuType] = useState<string>(currentMenu?.menuType || 'M');
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (open) {
      setFormKey((k) => k + 1);
      setMenuType(currentMenu?.menuType || 'M');
    }
  }, [open, currentMenu]);

  const { data: menuTree } = useQuery({
    queryKey: ['systemMenus'],
    queryFn: () => getSystemMenus(),
    enabled: open,
  });

  const mutation = useMutation({
    mutationFn: (values: API.UpdateMenuParams) =>
      updateMenu(currentMenu!.menuId!, values),
    onSuccess: () => {
      messageApi.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['systemMenus'] });
      onSuccess();
    },
  });

  return (
    <>
      {contextHolder}
      <ModalForm
        key={formKey}
        title="编辑菜单"
        open={open}
        onOpenChange={onOpenChange}
        modalProps={{ destroyOnClose: true }}
        initialValues={currentMenu ? {
          parentId: currentMenu.parentId,
          menuType: currentMenu.menuType,
          menuName: currentMenu.menuName,
          orderNum: currentMenu.orderNum,
          icon: currentMenu.icon,
          path: currentMenu.path,
          component: currentMenu.component,
          permission: currentMenu.permission,
          status: currentMenu.status,
          remark: currentMenu.remark,
        } : undefined}
        onValuesChange={(changed) => {
          if (changed.menuType) setMenuType(changed.menuType);
        }}
        onFinish={async (values) => {
          await mutation.mutateAsync(values as API.UpdateMenuParams);
          return true;
        }}
      >
        <ProFormTreeSelect
          name="parentId"
          label="上级菜单"
          placeholder="选择上级菜单"
          allowClear
          fieldProps={{
            treeData: toTreeSelectData(menuTree || [], currentMenu?.menuId),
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
        />
        <ProFormDigit name="orderNum" label="排序" min={0} />
        {menuType !== 'F' && (
          <>
            <ProFormText name="icon" label="图标" placeholder="如：SettingOutlined" />
            <ProFormText name="path" label="路由路径" />
          </>
        )}
        {menuType === 'C' && (
          <ProFormText name="component" label="组件路径" />
        )}
        {menuType === 'F' && (
          <ProFormText name="permission" label="权限标识" />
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

export default UpdateForm;
