'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

interface UseAnimationOptions {
  /** 依赖数组，变化时重新执行动画 */
  dependencies?: any[];
  /** 是否在依赖变化时 revert 之前的动画 */
  revertOnUpdate?: boolean;
}

/**
 * 封装 useGSAP 的动画 Hook
 * - 自动处理 reduced-motion 降级
 * - 自动清理动画上下文
 */
export function useAnimation(
  callback: () => void | (() => void),
  options: UseAnimationOptions = {},
) {
  const containerRef = useRef<HTMLDivElement>(null);

  const reducedMotion = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  useGSAP(() => {
    // 如果用户偏好减少动画，跳过动画回调
    if (reducedMotion) {
      return;
    }
    return callback();
  }, {
    scope: containerRef,
    dependencies: options.dependencies ?? [],
    revertOnUpdate: options.revertOnUpdate ?? false,
  });

  return { containerRef, reducedMotion };
}

/**
 * 简化的入场动画 Hook
 * 用于组件进入时的 stagger 动画
 */
export function useEnterAnimation(
  selector: string,
  stagger: number = 0.1,
) {
  return useAnimation(() => {
    gsap.from(selector, {
      opacity: 0,
      y: 15,
      scale: 0.97,
      duration: 0.25,
      ease: 'power2.out',
      stagger,
    });
  });
}
