import React from 'react';
import * as Icons from '@ant-design/icons';

/**
 * Ant Design Icon 字符串 → React 组件映射
 * 支持两种格式：
 *   - 完整名：DashboardOutlined、SettingOutlined
 *   - 短横线名：dashboard、setting、user-add
 */
const iconMap: Record<string, React.ReactNode> = {};

// 从 @ant-design/icons 自动收集所有图标
Object.keys(Icons).forEach((key) => {
  if (key.endsWith('Outlined') || key.endsWith('Filled') || key.endsWith('TwoTone')) {
    iconMap[key] = React.createElement((Icons as any)[key]);
    // 短横线格式：DashboardOutlined → dashboard
    const short = key
      .replace(/Outlined$|Filled$|TwoTone$/, '')
      .replace(/([A-Z])/g, '-$1')
      .toLowerCase()
      .replace(/^-/, '');
    if (!iconMap[short]) {
      iconMap[short] = iconMap[key];
    }
  }
});

/**
 * 根据 icon 名称返回 React 组件，找不到则返回 undefined
 */
export function getIconComponent(name?: string): React.ReactNode {
  if (!name) return undefined;
  // 直接匹配
  if (iconMap[name]) return iconMap[name];
  // 首字母大写 + Outlined 后缀兜底
  const capitalized = name.charAt(0).toUpperCase() + name.slice(1);
  const withSuffix = capitalized.endsWith('Outlined') ? capitalized : `${capitalized}Outlined`;
  return iconMap[withSuffix];
}
