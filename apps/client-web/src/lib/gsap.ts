import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

// 注册插件
gsap.registerPlugin(useGSAP);

// 全局默认配置
gsap.defaults({
  duration: 0.5,
  ease: 'power2.out',
});

// 导出供全局使用
export { gsap, useGSAP };
