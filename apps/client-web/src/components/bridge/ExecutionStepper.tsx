'use client';

import { useRef } from 'react';
import { useGSAP } from '@/lib/gsap';
import { gsap } from '@/lib/gsap';

type StepStatus = 'completed' | 'active' | 'pending' | 'failed';

interface Step {
  id: string;
  label: string;
  description: string;
}

interface ExecutionStepperProps {
  currentStep: 'idle' | 'approving' | 'burning' | 'attesting' | 'minting' | 'completed' | 'failed';
  txHashes?: {
    burn?: string;
    mint?: string;
  };
  error?: string;
}

const STEPS: Step[] = [
  { id: 'approve', label: '授权 USDC', description: 'Approve USDC spending' },
  { id: 'burn', label: '发送跨链交易', description: 'Burn tokens on source chain' },
  { id: 'attestation', label: '等待 Circle 证明', description: 'Waiting for attestation' },
  { id: 'mint', label: '目标链到账', description: 'Mint tokens on destination chain' },
];

function getStepStatus(stepIndex: number, currentStep: ExecutionStepperProps['currentStep']): StepStatus {
  const stepOrder = ['approving', 'burning', 'attesting', 'minting', 'completed'];
  const currentIndex = stepOrder.indexOf(currentStep);

  if (currentStep === 'failed') {
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'failed';
    return 'pending';
  }

  if (currentStep === 'idle') return 'pending';
  if (currentStep === 'completed') return 'completed';

  if (stepIndex < currentIndex) return 'completed';
  if (stepIndex === currentIndex) return 'active';
  return 'pending';
}

function StatusIcon({ status }: { status: StepStatus }) {
  if (status === 'completed') {
    return (
      <div className="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center">
        <svg className="w-4 h-4 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
    );
  }

  if (status === 'active') {
    return (
      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center animate-pulse">
        <svg className="w-4 h-4 text-primary animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        </svg>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
        <svg className="w-4 h-4 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </div>
    );
  }

  return (
    <div className="w-8 h-8 rounded-full bg-surface-border flex items-center justify-center">
      <svg className="w-4 h-4 text-content-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    </div>
  );
}

function TxLink({ hash, label }: { hash: string; label: string }) {
  return (
    <a
      href={`https://etherscan.io/tx/${hash}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline mt-0.5"
    >
      <span>{label}</span>
      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" y1="14" x2="21" y2="3" />
      </svg>
    </a>
  );
}

export function ExecutionStepper({ currentStep, txHashes, error }: ExecutionStepperProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // GSAP 入场动画
  useGSAP(() => {
    if (!containerRef.current) return;

    gsap.from('.stepper-step', {
      opacity: 0,
      x: -10,
      duration: 0.3,
      ease: 'power2.out',
      stagger: 0.15,
    });

    return () => {
      gsap.killTweensOf('.stepper-step');
    };
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="relative p-0 overflow-hidden">
      <div className="relative space-y-0">
        {STEPS.map((step, index) => {
          const status = getStepStatus(index, currentStep);
          const isLast = index === STEPS.length - 1;

          return (
            <div
              key={step.id}
              className="stepper-step flex gap-3"
            >
              {/* 左侧：图标 + 连接线 */}
              <div className="flex flex-col items-center">
                <StatusIcon status={status} />
                {!isLast && (
                  <div
                    className={`w-0.5 flex-1 min-h-[24px] my-1 rounded-full transition-colors duration-300 ${
                      status === 'completed' ? 'bg-success' : 'bg-surface-border'
                    }`}
                  />
                )}
              </div>

              {/* 右侧：文字内容 */}
              <div className={`pb-5 ${isLast ? 'pb-0' : ''}`}>
                <p
                  className={`text-sm font-medium ${
                    status === 'completed'
                      ? 'text-content'
                      : status === 'active'
                        ? 'text-primary'
                        : status === 'failed'
                          ? 'text-red-500'
                          : 'text-content-muted'
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-xs text-content-muted mt-0.5">{step.description}</p>

                {/* 交易哈希链接 */}
                {step.id === 'burn' && txHashes?.burn && (
                  <TxLink hash={txHashes.burn} label="查看交易" />
                )}
                {step.id === 'mint' && txHashes?.mint && (
                  <TxLink hash={txHashes.mint} label="查看交易" />
                )}

                {/* 错误信息 */}
                {status === 'failed' && error && (
                  <p className="text-xs text-red-500 mt-1">{error}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
