import { motion } from 'framer-motion'
import { Sparkles, Flame, AlertTriangle, Zap, CheckCircle2 } from 'lucide-react'
import { useStore } from '@/store/useStore'
import { previewCheckIn, getStreakMultiplier, getCurrentCultivationDate } from '@/utils/cultivation'

export default function CheckInPreview() {
  const { cultivator, getTodayRecord, events, config } = useStore()
  const todayRecord = getTodayRecord()
  const alreadyCheckedIn = !!todayRecord?.checkedIn

  let display: {
    expGained: number
    multiplier: number
    streakDays: number
    canBreakthrough: boolean
    didBreakthrough: boolean
    inQiDeviation: boolean
  }

  let title: string
  let titleIcon: React.ReactNode
  let titleColor: string

  if (alreadyCheckedIn && todayRecord) {
    const today = getCurrentCultivationDate(config.dayBoundaryHour)
    const todayBreakthroughEvents = events.filter(
      (e) => {
        const d = new Date(e.timestamp)
        const eventDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        return e.type === 'breakthrough' && eventDate === today
      }
    )
    const didBreakthrough = todayBreakthroughEvents.length > 0

    display = {
      expGained: todayRecord.expGained,
      multiplier: todayRecord.multiplier,
      streakDays: cultivator.streakDays,
      canBreakthrough: didBreakthrough,
      didBreakthrough,
      inQiDeviation: todayRecord.inQiDeviation,
    }
    title = '本次修炼结果'
    titleIcon = <CheckCircle2 size={16} className="text-emerald-400" />
    titleColor = 'text-emerald-400'
  } else {
    const preview = previewCheckIn(cultivator, false)
    display = {
      expGained: preview.expGained,
      multiplier: preview.multiplier,
      streakDays: preview.newStreakDays,
      canBreakthrough: preview.canBreakthrough,
      didBreakthrough: false,
      inQiDeviation: preview.inQiDeviation,
    }
    title = '本次修炼预演'
    titleIcon = <Sparkles size={16} className="text-amber-400" />
    titleColor = 'text-amber-400'
  }

  const nextMultiplier = alreadyCheckedIn
    ? getStreakMultiplier(cultivator.streakDays)
    : getStreakMultiplier(cultivator.streakDays + 1)
  const prevMultiplier = getStreakMultiplier(cultivator.streakDays)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-950/30 to-zinc-900/50 p-4"
    >
      <div className="mb-3 flex items-center gap-2">
        {titleIcon}
        <span className={`text-sm font-medium ${titleColor}`}>{title}</span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-3">
          <div className="mb-1 flex items-center gap-1">
            <Zap size={12} className="text-amber-400" />
            <span className="text-xs text-zinc-500">
              {alreadyCheckedIn ? '实际修为' : '预计修为'}
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-amber-300">+{display.expGained}</span>
            {display.multiplier !== 1 && (
              <span className="text-xs text-zinc-500">
                ×{display.multiplier.toFixed(1)}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-3">
          <div className="mb-1 flex items-center gap-1">
            <Flame size={12} className="text-orange-400" />
            <span className="text-xs text-zinc-500">
              {alreadyCheckedIn ? '实际连签' : '预计连签'}
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-orange-300">{display.streakDays}</span>
            <span className="text-xs text-zinc-500">天</span>
            {!display.inQiDeviation && !alreadyCheckedIn && nextMultiplier !== prevMultiplier && (
              <span className="ml-1 text-xs text-amber-500">
                ×{nextMultiplier.toFixed(1)}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-3">
          <div className="mb-1 flex items-center gap-1">
            {display.didBreakthrough ? (
              <Sparkles size={12} className="text-emerald-400" />
            ) : display.canBreakthrough ? (
              <Sparkles size={12} className="text-emerald-400" />
            ) : (
              <AlertTriangle size={12} className="text-zinc-500" />
            )}
            <span className="text-xs text-zinc-500">
              {alreadyCheckedIn ? '突破情况' : '突破可能'}
            </span>
          </div>
          <div>
            {display.didBreakthrough ? (
              <span className="text-sm font-bold text-emerald-400">已突破</span>
            ) : display.canBreakthrough ? (
              <span className="text-sm font-bold text-emerald-400">可突破</span>
            ) : (
              <span className="text-sm text-zinc-600">否</span>
            )}
          </div>
        </div>
      </div>

      {display.inQiDeviation && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-3 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-950/20 px-3 py-2"
        >
          <AlertTriangle size={14} className="text-red-400" />
          <span className="text-xs text-red-400">
            走火入魔中，修为减半，连签重置
          </span>
        </motion.div>
      )}
    </motion.div>
  )
}
