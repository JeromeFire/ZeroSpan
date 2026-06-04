import { BridgeCard } from '@/components/bridge';

export default function Home() {
  return (
    <div className="flex min-h-[calc(100vh-4rem-12px)] justify-center ml-[12px] mb-[12px] mr-[12px] rounded-xl bg-surface-secondary">
      {/* 浅色圆角容器 */}
      <div className="p-3 w-full max-w-[520px] mt-[10%]">
        <BridgeCard />
      </div>
    </div>
  );
}
