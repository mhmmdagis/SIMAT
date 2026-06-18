import { useMemo, useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BarChart3, PieChart, Info } from 'lucide-react'

// Premium color palette for villages in Donut Chart
const VILLAGE_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#EF4444', // Red
  '#14B8A6', // Teal
  '#6366F1', // Indigo
  '#84CC16', // Lime
]

export default function KecamatanCharts({
  newsRows = [],
  potencyRows = [],
  infrastructureRows = [],
  activeMetric = 'news',
  setActiveMetric,
}) {
  const [chartMode, setChartMode] = useState('single') // 'single' or 'multi'
  const [hoveredBar, setHoveredBar] = useState(null) // { villageId, x, y, data }
  const [hoveredSlice, setHoveredSlice] = useState(null) // villageIndex
  const containerRef = useRef(null)
  const [containerWidth, setContainerWidth] = useState(600)

  // Track container width for responsive SVG drawing
  useEffect(() => {
    if (!containerRef.current) return
    const handleResize = () => {
      setContainerWidth(containerRef.current.getBoundingClientRect().width)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Aggregate and align all village data
  const combinedData = useMemo(() => {
    const map = {}
    
    const process = (rows, field) => {
      rows.forEach(r => {
        const id = r.region_id
        if (!map[id]) {
          map[id] = {
            id,
            name: r.region_name || `Desa/Wilayah ${id}`,
            type: r.region_type || 'desa',
            news: 0,
            potencies: 0,
            infrastructures: 0,
          }
        }
        if (field === 'news') map[id].news = r.total_news ?? 0
        if (field === 'potencies') map[id].potencies = r.total_potencies ?? 0
        if (field === 'infrastructures') map[id].infrastructures = r.total_infrastructures ?? 0
      })
    }

    process(newsRows, 'news')
    process(potencyRows, 'potencies')
    process(infrastructureRows, 'infrastructures')

    return Object.values(map)
  }, [newsRows, potencyRows, infrastructureRows])

  // Get active configurations
  const metricConfig = useMemo(() => {
    return {
      news: {
        label: 'Berita Desa',
        key: 'news',
        color: '#3B82F6', // Blue
        gradient: ['#3B82F6', '#1D4ED8'],
        shadow: 'rgba(59, 130, 246, 0.3)',
      },
      potencies: {
        label: 'Potensi Desa',
        key: 'potencies',
        color: '#10B981', // Emerald
        gradient: ['#10B981', '#047857'],
        shadow: 'rgba(16, 185, 129, 0.3)',
      },
      infrastructures: {
        label: 'Infrastruktur',
        key: 'infrastructures',
        color: '#F59E0B', // Amber
        gradient: ['#F59E0B', '#B45309'],
        shadow: 'rgba(245, 158, 11, 0.3)',
      },
    }
  }, [])

  const currentCfg = metricConfig[activeMetric]

  // Calculations for Bar Chart SVG
  const barChartParams = useMemo(() => {
    const padding = { top: 40, right: 30, bottom: 60, left: 55 }
    const height = 300
    const innerWidth = Math.max(containerWidth - padding.left - padding.right, 200)
    const innerHeight = height - padding.top - padding.bottom

    // Calculate max value
    const maxValue = chartMode === 'single'
      ? Math.max(...combinedData.map(d => d[currentCfg.key]), 5)
      : Math.max(...combinedData.flatMap(d => [d.news, d.potencies, d.infrastructures]), 5)
    // Round to nice ceiling (e.g. multiples of 5 or 10)
    const roundedMax = Math.ceil(maxValue / 5) * 5

    return { padding, height, innerWidth, innerHeight, roundedMax }
  }, [combinedData, containerWidth, chartMode, currentCfg])

  // Donut chart calculations
  const donutData = useMemo(() => {
    const key = currentCfg.key
    const total = combinedData.reduce((sum, d) => sum + d[key], 0)
    
    let cumulativePercent = 0
    return combinedData.map((d, idx) => {
      const value = d[key]
      const percent = total > 0 ? (value / total) * 100 : 0
      const startPercent = cumulativePercent
      cumulativePercent += percent

      return {
        ...d,
        value,
        percent,
        startPercent,
        color: VILLAGE_COLORS[idx % VILLAGE_COLORS.length],
      }
    })
  }, [combinedData, currentCfg])

  const donutTotal = useMemo(() => {
    return donutData.reduce((sum, d) => sum + d.value, 0)
  }, [donutData])

  // Mouse movement on Bar SVG to show floating tooltip
  const handleBarMouseMove = (e, d, rectX, rectY, valueText, color) => {
    const svgRect = e.currentTarget.ownerSVGElement.getBoundingClientRect()
    const x = e.clientX - svgRect.left
    const y = e.clientY - svgRect.top
    setHoveredBar({
      name: d.name,
      valueText,
      color,
      x,
      y,
    })
  }

  const handleBarMouseLeave = () => {
    setHoveredBar(null)
  }

  // Draw grid lines for Bar Chart
  const gridLines = useMemo(() => {
    const { roundedMax } = barChartParams
    const steps = 4
    return Array.from({ length: steps + 1 }).map((_, i) => {
      return (roundedMax / steps) * i
    })
  }, [barChartParams])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* ── BAR CHART (Perbandingan Desa) ── */}
      <div ref={containerRef} className="lg:col-span-2 bg-white dark:bg-[#1a1a1e] border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm relative flex flex-col justify-between overflow-hidden group/card hover:shadow-md transition-all duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/20 flex items-center justify-center text-blue-600">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">Perbandingan Data Desa</h3>
              <p className="text-xs text-gray-500">Visualisasi kontribusi data tiap desa/wilayah</p>
            </div>
          </div>

          {/* Toggle Single vs Multi */}
          <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-lg self-start sm:self-auto">
            <button
              onClick={() => setChartMode('single')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                chartMode === 'single'
                  ? 'bg-white dark:bg-[#1a1a1e] shadow-xs text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Fokus Aktif
            </button>
            <button
              onClick={() => setChartMode('multi')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                chartMode === 'multi'
                  ? 'bg-white dark:bg-[#1a1a1e] shadow-xs text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Multi-Dimensi
            </button>
          </div>
        </div>

        {/* Empty State */}
        {combinedData.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16">
            <Info className="w-8 h-8 text-gray-300 mb-2" />
            <p className="text-sm text-gray-400">Tidak ada data untuk dibandingkan.</p>
          </div>
        ) : (
          <div className="relative select-none flex-1">
            <svg
              width="100%"
              height={barChartParams.height}
              className="overflow-visible"
            >
              {/* Gradients Defs */}
              <defs>
                <linearGradient id="grad-news" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>
                <linearGradient id="grad-potencies" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#047857" />
                </linearGradient>
                <linearGradient id="grad-infrastructures" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#B45309" />
                </linearGradient>
                <filter id="shadow-glow" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.15" />
                </filter>
              </defs>

              {/* Grid Lines & Left Axis Labels */}
              {gridLines.map((val, idx) => {
                const y =
                  barChartParams.padding.top +
                  barChartParams.innerHeight -
                  (val / barChartParams.roundedMax) * barChartParams.innerHeight

                return (
                  <g key={`grid-${val}`} className="opacity-80">
                    <line
                      x1={barChartParams.padding.left}
                      y1={y}
                      x2={barChartParams.padding.left + barChartParams.innerWidth}
                      y2={y}
                      className="stroke-gray-100 dark:stroke-gray-800/80"
                      strokeWidth={1}
                      strokeDasharray={idx === 0 ? 'none' : '4 4'}
                    />
                    <text
                      x={barChartParams.padding.left - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="text-[10px] fill-gray-400 dark:fill-gray-500 font-mono font-medium"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Bars rendering */}
              {combinedData.map((d, idx) => {
                const numGroups = combinedData.length
                const groupWidth = barChartParams.innerWidth / numGroups
                const groupX = barChartParams.padding.left + idx * groupWidth

                if (chartMode === 'single') {
                  // Single focusing bar chart
                  const val = d[currentCfg.key]
                  const barHeight = (val / barChartParams.roundedMax) * barChartParams.innerHeight
                  const barWidth = Math.min(groupWidth * 0.45, 32)
                  const x = groupX + (groupWidth - barWidth) / 2
                  const y = barChartParams.padding.top + barChartParams.innerHeight - barHeight

                  return (
                    <g key={`bar-single-${d.id}`} className="group/bar cursor-pointer">
                      <motion.rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={barHeight}
                        rx={6}
                        fill={`url(#grad-${currentCfg.key})`}
                        filter="url(#shadow-glow)"
                        initial={{ scaleY: 0, originY: 1 }}
                        animate={{ scaleY: 1 }}
                        transition={{ duration: 0.6, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                        className="transition-all duration-300 hover:brightness-110"
                        onMouseMove={(e) =>
                          handleBarMouseMove(
                            e,
                            d,
                            x,
                            y,
                            `${currentCfg.label}: ${val} item`,
                            currentCfg.color
                          )
                        }
                        onMouseLeave={handleBarMouseLeave}
                      />
                      {/* X Axis Labels */}
                      <text
                        x={groupX + groupWidth / 2}
                        y={barChartParams.height - barChartParams.padding.bottom + 20}
                        textAnchor="middle"
                        className="text-[10px] font-bold fill-gray-600 dark:fill-gray-400 cursor-pointer"
                      >
                        {d.name.length > 12 ? d.name.substring(0, 10) + '..' : d.name}
                      </text>
                      <text
                        x={groupX + groupWidth / 2}
                        y={barChartParams.height - barChartParams.padding.bottom + 34}
                        textAnchor="middle"
                        className="text-[8px] font-semibold tracking-wider fill-gray-400 uppercase"
                      >
                        {d.type}
                      </text>
                    </g>
                  )
                } else {
                  // Multi-dimension side-by-side grouped bars
                  const barKeys = ['news', 'potencies', 'infrastructures']
                  const subBarWidth = Math.min((groupWidth * 0.7) / 3, 10)
                  const groupInnerWidth = subBarWidth * 3 + 6 // 3 bars + gap
                  const startX = groupX + (groupWidth - groupInnerWidth) / 2

                  return (
                    <g key={`bar-group-${d.id}`}>
                      {barKeys.map((key, keyIdx) => {
                        const val = d[key]
                        const cfg = metricConfig[key]
                        const barHeight = (val / barChartParams.roundedMax) * barChartParams.innerHeight
                        const x = startX + keyIdx * (subBarWidth + 2)
                        const y = barChartParams.padding.top + barChartParams.innerHeight - barHeight

                        return (
                          <motion.rect
                            key={`sub-bar-${key}-${d.id}`}
                            x={x}
                            y={y}
                            width={subBarWidth}
                            height={barHeight}
                            rx={3}
                            fill={`url(#grad-${key})`}
                            initial={{ scaleY: 0, originY: 1 }}
                            animate={{ scaleY: 1 }}
                            transition={{ duration: 0.6, delay: (idx * 3 + keyIdx) * 0.02, ease: [0.22, 1, 0.36, 1] }}
                            className="cursor-pointer hover:brightness-110 transition-all"
                            onMouseMove={(e) =>
                              handleBarMouseMove(
                                e,
                                d,
                                x,
                                y,
                                `${cfg.label}: ${val} item`,
                                cfg.color
                              )
                            }
                            onMouseLeave={handleBarMouseLeave}
                          />
                        )
                      })}
                      {/* X Axis Labels */}
                      <text
                        x={groupX + groupWidth / 2}
                        y={barChartParams.height - barChartParams.padding.bottom + 20}
                        textAnchor="middle"
                        className="text-[10px] font-bold fill-gray-600 dark:fill-gray-400"
                      >
                        {d.name.length > 12 ? d.name.substring(0, 10) + '..' : d.name}
                      </text>
                      <text
                        x={groupX + groupWidth / 2}
                        y={barChartParams.height - barChartParams.padding.bottom + 34}
                        textAnchor="middle"
                        className="text-[8px] font-semibold tracking-wider fill-gray-400 uppercase"
                      >
                        {d.type}
                      </text>
                    </g>
                  )
                }
              })}
            </svg>

            {/* Custom Tooltip */}
            <AnimatePresence>
              {hoveredBar && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.12 }}
                  style={{
                    position: 'absolute',
                    left: hoveredBar.x + 12,
                    top: hoveredBar.y - 45,
                    pointerEvents: 'none',
                  }}
                  className="z-30 bg-white/95 dark:bg-[#252529]/95 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 shadow-lg backdrop-blur-xs flex flex-col gap-0.5 text-xs font-semibold"
                >
                  <span className="text-gray-900 dark:text-gray-100">{hoveredBar.name}</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: hoveredBar.color }}
                    />
                    <span className="text-gray-600 dark:text-gray-400">{hoveredBar.valueText}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Legend of multi-dimension */}
        {chartMode === 'multi' && (
          <div className="flex justify-center gap-5 mt-2 pt-3 border-t border-gray-100 dark:border-gray-800/60 flex-wrap">
            {Object.entries(metricConfig).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setActiveMetric(key)}
                className={`flex items-center gap-2 px-2.5 py-1 rounded-md text-[11px] font-bold border transition-all ${
                  activeMetric === key
                    ? 'border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/60'
                    : 'border-transparent text-gray-500'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: cfg.color }}
                />
                <span className="text-gray-700 dark:text-gray-300">{cfg.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── DONUT CHART (Kontribusi Sektoral) ── */}
      <div className="bg-white dark:bg-[#1a1a1e] border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300 group/card">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-600">
            <PieChart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">Distribusi Kontribusi</h3>
            <p className="text-xs text-gray-500">Porsi kontribusi per desa untuk {currentCfg.label}</p>
          </div>
        </div>

        {donutTotal === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16">
            <Info className="w-8 h-8 text-gray-300 mb-2" />
            <p className="text-sm text-gray-400 text-center px-4">
              Belum ada data {currentCfg.label.toLowerCase()} yang dimasukkan.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-6 flex-1">
            {/* SVG Donut */}
            <div className="relative w-44 h-44 shrink-0">
              <svg width="100%" height="100%" viewBox="0 0 42 42" className="overflow-visible -rotate-90">
                <circle
                  cx="21"
                  cy="21"
                  r="15.915"
                  fill="transparent"
                  stroke="#f3f4f6"
                  strokeWidth="3.2"
                  className="dark:stroke-gray-800"
                />
                {donutData.map((slice, idx) => {
                  if (slice.percent === 0) return null

                  const strokeDasharray = `${slice.percent} ${100 - slice.percent}`
                  const strokeDashoffset = 100 - slice.startPercent + (idx === 0 ? 0 : 0.0) // adjust a tiny bit if needed
                  const isHovered = hoveredSlice === idx

                  return (
                    <motion.circle
                      key={`slice-${slice.id}`}
                      cx="21"
                      cy="21"
                      r="15.915"
                      fill="transparent"
                      stroke={slice.color}
                      strokeWidth={isHovered ? 4.5 : 3.5}
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      className="cursor-pointer transition-all duration-200 hover:brightness-105"
                      onMouseEnter={() => setHoveredSlice(idx)}
                      onMouseLeave={() => setHoveredSlice(null)}
                      initial={{ strokeDashoffset: 100 }}
                      animate={{ strokeDashoffset }}
                      transition={{ duration: 0.8, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )
                })}
              </svg>
              {/* Counter Center */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Total</span>
                <span className="text-2xl font-black text-gray-900 dark:text-white tabular-nums tracking-tight">
                  {donutTotal}
                </span>
                <span className="text-[9px] text-gray-400 font-semibold truncate max-w-[100px] text-center">
                  {currentCfg.label}
                </span>
              </div>
            </div>

            {/* Micro Legend */}
            <div className="w-full bg-gray-50/50 dark:bg-gray-900/30 rounded-xl border border-gray-100 dark:border-gray-800/80 p-3 space-y-2 max-h-[160px] overflow-y-auto">
              {donutData.map((slice, idx) => {
                if (slice.value === 0) return null
                const isHovered = hoveredSlice === idx

                return (
                  <div
                    key={`legend-${slice.id}`}
                    className={`flex items-center justify-between gap-3 text-xs transition-colors rounded-md p-0.5 ${
                      isHovered ? 'bg-gray-100 dark:bg-gray-800' : ''
                    }`}
                    onMouseEnter={() => setHoveredSlice(idx)}
                    onMouseLeave={() => setHoveredSlice(null)}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="font-semibold text-gray-700 dark:text-gray-300 truncate">
                        {slice.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 text-right font-mono text-[11px]">
                      <span className="font-bold text-gray-900 dark:text-gray-100">{slice.value}</span>
                      <span className="text-gray-400 dark:text-gray-500">({slice.percent.toFixed(1)}%)</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
