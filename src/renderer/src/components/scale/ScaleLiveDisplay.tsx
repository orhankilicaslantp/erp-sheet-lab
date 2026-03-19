import { cn } from '../../utils/cn'
import type { ScaleReading } from '../../types'

interface ScaleLiveDisplayProps {
  reading: ScaleReading | null
}

export function ScaleLiveDisplay({ reading }: ScaleLiveDisplayProps) {
  const parts = reading ? reading.weightGr.toFixed(2).split('.') : null

  return (
    <div className="flex flex-col items-center justify-center">
      <p className="text-xs font-black uppercase tracking-[0.2em] text-[#666]">
        TERAZİ OKUMA
      </p>

      <div className="mt-4 flex items-end gap-1">
        {parts ? (
          <>
            <span
              className={cn(
                'scale-num font-black leading-none transition-all duration-300',
                'text-[120px]',
                reading?.stable ? 'text-white' : 'text-[#555] animate-blink'
              )}
            >
              {parts[0]}
            </span>
            <span
              className={cn(
                'scale-num mb-4 font-black leading-none transition-all duration-300',
                'text-[72px]',
                reading?.stable ? 'text-[#bbb]' : 'text-[#3a3a3a] animate-blink'
              )}
            >
              .{parts[1]}
            </span>
            <span className="mb-5 ml-2 text-4xl font-bold text-[#777]">gr</span>
          </>
        ) : (
          <span className="scale-num text-[90px] font-black text-[#2a2a2a]">---</span>
        )}
      </div>

      {/* Stabilite göstergesi */}
      <div
        className={cn(
          'mt-6 flex items-center gap-2.5 rounded-xl px-6 py-3',
          !reading
            ? 'bg-[#1f1f1f] text-[#555]'
            : reading.stable
              ? 'bg-green-700 text-white'
              : 'bg-amber-600 text-black'
        )}
      >
        <div
          className={cn(
            'h-3 w-3 rounded-full',
            !reading ? 'bg-[#444]' : reading.stable ? 'bg-white' : 'bg-black animate-blink'
          )}
        />
        <span className="text-base font-black uppercase tracking-wide">
          {!reading
            ? 'BAĞLANTI BEKLENİYOR'
            : reading.stable
              ? 'STABİL'
              : 'YERLEŞİYOR...'}
        </span>
      </div>
    </div>
  )
}
