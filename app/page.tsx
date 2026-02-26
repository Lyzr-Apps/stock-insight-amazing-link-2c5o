'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  FiTrendingUp,
  FiTrendingDown,
  FiTarget,
  FiShield,
  FiInfo,
  FiArrowUpRight,
  FiCalendar,
  FiAlertTriangle,
  FiRefreshCw,
  FiBarChart2,
  FiDollarSign,
  FiClock,
  FiActivity,
  FiChevronDown,
  FiChevronUp,
  FiZap,
  FiLayers,
} from 'react-icons/fi'

// ============================================================================
// TYPES
// ============================================================================

interface MarketOverview {
  nifty_trend: string
  sensex_trend: string
  market_sentiment: string
  fii_dii_activity: string
  key_news: string
}

interface IntradayPick {
  stock_name: string
  symbol: string
  sector: string
  current_price: string
  target_price: string
  stop_loss: string
  risk_level: string
  current_impact_reason: string
  future_trend_reason: string
  seasonal_trend: string
}

interface ShortTermPick extends IntradayPick {
  investment_horizon: string
}

interface LongTermPick extends ShortTermPick {
  fundamental_strength: string
}

interface MetalAnalysis {
  current_price: string
  price_trend: string
  key_drivers: string
  current_impact_reason: string
  future_trend_reason: string
  investment_recommendation: string
}

interface AnalysisData {
  market_overview: MarketOverview
  intraday_picks: IntradayPick[]
  short_term_picks: ShortTermPick[]
  long_term_picks: LongTermPick[]
  gold_analysis: MetalAnalysis
  silver_analysis: MetalAnalysis
  disclaimer: string
  analysis_timestamp: string
}

// ============================================================================
// CONSTANTS
// ============================================================================

const AGENT_ID = '699fcded1b9c208ae66312c7'

const SAMPLE_DATA: AnalysisData = {
  market_overview: {
    nifty_trend: 'Bullish - Nifty 50 trading at 22,850, up 1.2% on strong IT and banking sector performance. Support at 22,500, resistance at 23,100.',
    sensex_trend: 'Positive - Sensex at 75,420, gaining 890 points driven by HDFC Bank, Infosys, and Reliance rally. 50-DMA acting as strong support.',
    market_sentiment: 'Cautiously Bullish - Markets showing resilience despite global uncertainty. Domestic fundamentals remain strong with steady FII inflows.',
    fii_dii_activity: 'FIIs net buyers at Rs 2,340 crore. DIIs also net buyers at Rs 1,890 crore. Dual buying signals strong institutional confidence.',
    key_news: 'RBI keeps repo rate unchanged at 6.5%. Q3 GDP growth at 8.4% exceeds expectations. Government capex push continues with infrastructure spending up 28% YoY.',
  },
  intraday_picks: [
    {
      stock_name: 'Tata Consultancy Services',
      symbol: 'TCS',
      sector: 'Information Technology',
      current_price: 'Rs 4,125',
      target_price: 'Rs 4,195',
      stop_loss: 'Rs 4,080',
      risk_level: 'Low',
      current_impact_reason: 'Strong Q3 results with revenue growth of 4.2% QoQ. Major deal wins worth $7.8B in TCV. AI and cloud services driving new revenue streams.',
      future_trend_reason: 'IT sector benefiting from global digital transformation spending. TCS well-positioned for large enterprise deals. BFSI vertical showing recovery.',
      seasonal_trend: 'Historically strong in Q4 due to budget season and increased technology spending by enterprises.',
    },
    {
      stock_name: 'HDFC Bank',
      symbol: 'HDFCBANK',
      sector: 'Banking',
      current_price: 'Rs 1,645',
      target_price: 'Rs 1,680',
      stop_loss: 'Rs 1,620',
      risk_level: 'Low',
      current_impact_reason: 'Post-merger integration progressing well. NIM stable at 3.6%. Retail loan book growing at 18% YoY.',
      future_trend_reason: 'Credit growth at 16% signals strong demand. Rate cut cycle expected to begin soon, positive for banking sector.',
      seasonal_trend: 'Banks typically see strong performance in March quarter due to increased lending activity.',
    },
    {
      stock_name: 'Bharat Electronics',
      symbol: 'BEL',
      sector: 'Defence',
      current_price: 'Rs 268',
      target_price: 'Rs 278',
      stop_loss: 'Rs 262',
      risk_level: 'Medium',
      current_impact_reason: 'Order book at Rs 76,000 crore, highest ever. Defence budget allocation increased by 13%. Strong execution in recent quarters.',
      future_trend_reason: 'Make in India push benefiting defence PSUs. Electronic warfare and radar systems seeing increased demand globally.',
      seasonal_trend: 'Defence stocks typically rally pre-budget and during Q4 due to government spending push.',
    },
  ],
  short_term_picks: [
    {
      stock_name: 'Infosys',
      symbol: 'INFY',
      sector: 'Information Technology',
      current_price: 'Rs 1,820',
      target_price: 'Rs 1,950',
      stop_loss: 'Rs 1,760',
      risk_level: 'Low',
      investment_horizon: '2-4 weeks',
      current_impact_reason: 'Upgraded guidance to 1.5-2% revenue growth. Generative AI deal pipeline expanding. Operating margin improved to 21.5%.',
      future_trend_reason: 'Enterprise AI adoption accelerating. Infosys Topaz platform gaining traction with Fortune 500 clients.',
      seasonal_trend: 'IT services demand peaks in Q1 as clients finalize annual tech budgets.',
    },
    {
      stock_name: 'Larsen & Toubro',
      symbol: 'LT',
      sector: 'Infrastructure',
      current_price: 'Rs 3,680',
      target_price: 'Rs 3,850',
      stop_loss: 'Rs 3,560',
      risk_level: 'Medium',
      investment_horizon: '3-4 weeks',
      current_impact_reason: 'Record order inflows of Rs 80,000+ crore. Government infrastructure spending accelerating. Green energy segment showing 40% growth.',
      future_trend_reason: 'India infrastructure supercycle continues. Smart cities, metro projects, and renewable energy driving multi-year growth.',
      seasonal_trend: 'Infrastructure stocks benefit from pre-election spending and March quarter government disbursements.',
    },
  ],
  long_term_picks: [
    {
      stock_name: 'Reliance Industries',
      symbol: 'RELIANCE',
      sector: 'Conglomerate',
      current_price: 'Rs 2,920',
      target_price: 'Rs 3,400',
      stop_loss: 'Rs 2,750',
      risk_level: 'Low',
      investment_horizon: '6-12 months',
      current_impact_reason: 'Jio subscriber base crosses 480 million. Retail revenue up 25% YoY. New energy business gaining momentum with giga factory plans.',
      future_trend_reason: 'Digital services and retail creating a consumer ecosystem moat. Green hydrogen and solar manufacturing to drive next growth phase. Potential Jio IPO as catalyst.',
      seasonal_trend: 'Conglomerates show steady year-round performance with consumer spending peaks during festive season.',
      fundamental_strength: 'Dominant market position across O2C, digital, retail. Net debt-free balance sheet. ROIC of 12.5%. Best positioned for India consumption story.',
    },
    {
      stock_name: 'ICICI Bank',
      symbol: 'ICICIBANK',
      sector: 'Banking',
      current_price: 'Rs 1,120',
      target_price: 'Rs 1,350',
      stop_loss: 'Rs 1,020',
      risk_level: 'Low',
      investment_horizon: '8-12 months',
      current_impact_reason: 'ROE at 18.2%, best among large banks. Asset quality pristine with GNPA at 2.3%. Technology-led retail acquisition driving 22% growth.',
      future_trend_reason: 'India credit penetration at 55% vs 150%+ in developed markets. ICICI Bank gaining market share in retail and SME segments.',
      seasonal_trend: 'Banks benefit from festive season lending in H2 and year-end financial planning.',
      fundamental_strength: 'Best-in-class asset quality. Diversified loan book. Strong digital platform. Subsidiary value in insurance, AMC, securities underappreciated.',
    },
  ],
  gold_analysis: {
    current_price: 'Rs 72,450 per 10g (24K)',
    price_trend: 'Bullish - Gold near all-time highs, up 12% YTD. Testing resistance at Rs 73,000. Strong support at Rs 70,500.',
    key_drivers: 'Central bank buying at record levels. Geopolitical tensions supporting safe-haven demand. US Fed rate cut expectations strengthening gold.',
    current_impact_reason: 'Dollar weakness and declining US real yields making gold attractive. Indian wedding season boosting physical demand. ETF inflows turning positive.',
    future_trend_reason: 'De-dollarization trends and geopolitical uncertainty likely to sustain demand. Rate cut cycle globally will reduce opportunity cost of holding gold.',
    investment_recommendation: 'Accumulate on dips. Allocate 10-15% of portfolio to gold. Consider Sovereign Gold Bonds for tax efficiency. Physical gold and gold ETFs both recommended.',
  },
  silver_analysis: {
    current_price: 'Rs 84,200 per kg',
    price_trend: 'Bullish with volatility - Silver up 18% YTD, outperforming gold. Trading near Rs 85,000 resistance. Gold-to-silver ratio at 85.',
    key_drivers: 'Industrial demand surge from solar panel manufacturing. EV battery components requiring silver. Green energy transition driving structural demand increase.',
    current_impact_reason: 'India solar capacity addition target of 50GW annually requires significant silver. Industrial consumption exceeding mine supply for third consecutive year.',
    future_trend_reason: 'Silver deficit expected to widen as green energy adoption accelerates. Photovoltaic demand alone could consume 20% of annual supply by 2025.',
    investment_recommendation: 'Strong buy for both investment and industrial exposure. Consider silver ETFs for convenience. Physical silver for long-term holding. Higher risk-reward than gold.',
  },
  disclaimer: 'This analysis is for informational and educational purposes only. It does not constitute investment advice, financial advice, or trading advice. Past performance is not indicative of future results. Always consult a SEBI-registered investment advisor before making investment decisions. Markets carry inherent risks and you may lose part or all of your investment.',
  analysis_timestamp: '2025-02-26T10:30:00+05:30',
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getRiskColor(risk: string): string {
  const r = (risk ?? '').toLowerCase()
  if (r.includes('low')) return 'text-emerald-400 bg-emerald-400/10 border border-emerald-400/30'
  if (r.includes('high')) return 'text-red-400 bg-red-400/10 border border-red-400/30'
  return 'text-amber-400 bg-amber-400/10 border border-amber-400/30'
}

function getSentimentColor(sentiment: string): string {
  const s = (sentiment ?? '').toLowerCase()
  if (s.includes('bullish') || s.includes('positive')) return 'text-emerald-400'
  if (s.includes('bearish') || s.includes('negative')) return 'text-red-400'
  return 'text-amber-400'
}

function getSentimentBg(sentiment: string): string {
  const s = (sentiment ?? '').toLowerCase()
  if (s.includes('bullish') || s.includes('positive')) return 'from-emerald-500/10 to-emerald-500/5 border-emerald-500/20'
  if (s.includes('bearish') || s.includes('negative')) return 'from-red-500/10 to-red-500/5 border-red-500/20'
  return 'from-amber-500/10 to-amber-500/5 border-amber-500/20'
}

function getTrendIcon(trend: string) {
  const t = (trend ?? '').toLowerCase()
  if (t.includes('bullish') || t.includes('positive') || t.includes('up')) {
    return <FiTrendingUp className="w-5 h-5 text-emerald-400" />
  }
  if (t.includes('bearish') || t.includes('negative') || t.includes('down')) {
    return <FiTrendingDown className="w-5 h-5 text-red-400" />
  }
  return <FiActivity className="w-5 h-5 text-amber-400" />
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

// ============================================================================
// SUB COMPONENTS
// ============================================================================

function LoadingOverlay() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/90 backdrop-blur-sm">
      <div className="text-center space-y-6">
        <div className="relative mx-auto w-20 h-20">
          <div className="absolute inset-0 rounded-full border-2 border-emerald-500/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-emerald-400 animate-spin" />
          <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-amber-400 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          <div className="absolute inset-4 rounded-full border-2 border-transparent border-t-sky-400 animate-spin" style={{ animationDuration: '2s' }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <FiBarChart2 className="w-6 h-6 text-emerald-400" />
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-xl font-semibold text-slate-100">Analyzing Indian Markets</p>
          <p className="text-sm text-slate-400 max-w-xs">Scanning stocks, news, macro trends, gold and silver data...</p>
        </div>
        <div className="flex items-center justify-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  )
}

function MarketOverviewCard({ icon, title, content, colorClass }: { icon: React.ReactNode; title: string; content: string; colorClass?: string }) {
  return (
    <div className="rounded-xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 p-4 backdrop-blur-lg hover:border-slate-600/50 transition-all duration-300">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</h3>
      </div>
      <p className={cn('text-sm leading-relaxed', colorClass ?? 'text-slate-200')}>{content}</p>
    </div>
  )
}

function StockCard({ stock, type }: { stock: any; type: 'intraday' | 'short_term' | 'long_term' }) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    impact: true,
    future: true,
    seasonal: true,
    fundamental: true,
  })

  const toggleSection = (key: string) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className="rounded-xl bg-gradient-to-br from-slate-800/70 to-slate-900/70 border border-slate-700/40 backdrop-blur-lg hover:border-slate-600/60 hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-300 overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-slate-700/40">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-slate-100 leading-tight">{stock?.stock_name ?? 'Unknown Stock'}</h3>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <Badge className="bg-sky-500/10 text-sky-400 border border-sky-500/30 text-xs px-2 py-0.5">{stock?.symbol ?? 'N/A'}</Badge>
              <span className="text-xs text-slate-500">{stock?.sector ?? ''}</span>
            </div>
          </div>
          <div className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold', getRiskColor(stock?.risk_level ?? ''))}>
            {stock?.risk_level ?? 'N/A'} Risk
          </div>
        </div>

        {/* Price Row */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="rounded-lg bg-slate-900/60 p-3 text-center">
            <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider mb-0.5">Current</p>
            <p className="text-sm font-bold text-slate-100">{stock?.current_price ?? '-'}</p>
          </div>
          <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 p-3 text-center">
            <p className="text-[10px] font-medium text-emerald-500/70 uppercase tracking-wider mb-0.5">Target</p>
            <p className="text-sm font-bold text-emerald-400">{stock?.target_price ?? '-'}</p>
          </div>
          <div className="rounded-lg bg-red-500/5 border border-red-500/20 p-3 text-center">
            <p className="text-[10px] font-medium text-red-500/70 uppercase tracking-wider mb-0.5">Stop Loss</p>
            <p className="text-sm font-bold text-red-400">{stock?.stop_loss ?? '-'}</p>
          </div>
        </div>

        {/* Investment Horizon (for short/long term) */}
        {(type === 'short_term' || type === 'long_term') && stock?.investment_horizon && (
          <div className="flex items-center gap-2 mt-3 text-xs text-slate-400">
            <FiClock className="w-3.5 h-3.5" />
            <span>Horizon: <span className="text-slate-200 font-medium">{stock.investment_horizon}</span></span>
          </div>
        )}
      </div>

      {/* Expandable Sections */}
      <div className="divide-y divide-slate-700/30">
        {/* Current Impact */}
        <div>
          <button onClick={() => toggleSection('impact')} className="w-full flex items-center justify-between px-5 py-3 hover:bg-slate-800/40 transition-colors">
            <div className="flex items-center gap-2">
              <FiInfo className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Current Impact</span>
            </div>
            {expandedSections.impact ? <FiChevronUp className="w-4 h-4 text-slate-500" /> : <FiChevronDown className="w-4 h-4 text-slate-500" />}
          </button>
          {expandedSections.impact && (
            <div className="px-5 pb-4 text-sm text-slate-300 leading-relaxed">
              {renderMarkdown(stock?.current_impact_reason ?? '')}
            </div>
          )}
        </div>

        {/* Future Trend */}
        <div>
          <button onClick={() => toggleSection('future')} className="w-full flex items-center justify-between px-5 py-3 hover:bg-slate-800/40 transition-colors">
            <div className="flex items-center gap-2">
              <FiArrowUpRight className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Future Trend</span>
            </div>
            {expandedSections.future ? <FiChevronUp className="w-4 h-4 text-slate-500" /> : <FiChevronDown className="w-4 h-4 text-slate-500" />}
          </button>
          {expandedSections.future && (
            <div className="px-5 pb-4 text-sm text-slate-300 leading-relaxed">
              {renderMarkdown(stock?.future_trend_reason ?? '')}
            </div>
          )}
        </div>

        {/* Seasonal Pattern */}
        <div>
          <button onClick={() => toggleSection('seasonal')} className="w-full flex items-center justify-between px-5 py-3 hover:bg-slate-800/40 transition-colors">
            <div className="flex items-center gap-2">
              <FiCalendar className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Seasonal Pattern</span>
            </div>
            {expandedSections.seasonal ? <FiChevronUp className="w-4 h-4 text-slate-500" /> : <FiChevronDown className="w-4 h-4 text-slate-500" />}
          </button>
          {expandedSections.seasonal && (
            <div className="px-5 pb-4 text-sm text-slate-300 leading-relaxed">
              {renderMarkdown(stock?.seasonal_trend ?? '')}
            </div>
          )}
        </div>

        {/* Fundamental Strength (long-term only) */}
        {type === 'long_term' && stock?.fundamental_strength && (
          <div>
            <button onClick={() => toggleSection('fundamental')} className="w-full flex items-center justify-between px-5 py-3 hover:bg-slate-800/40 transition-colors">
              <div className="flex items-center gap-2">
                <FiShield className="w-4 h-4 text-violet-400" />
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Fundamental Strength</span>
              </div>
              {expandedSections.fundamental ? <FiChevronUp className="w-4 h-4 text-slate-500" /> : <FiChevronDown className="w-4 h-4 text-slate-500" />}
            </button>
            {expandedSections.fundamental && (
              <div className="px-5 pb-4 text-sm text-slate-300 leading-relaxed">
                {renderMarkdown(stock.fundamental_strength)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function MetalCard({ metal, type }: { metal: MetalAnalysis | undefined; type: 'gold' | 'silver' }) {
  const isGold = type === 'gold'
  const accentColor = isGold ? 'amber' : 'slate'
  const gradientFrom = isGold ? 'from-amber-500/10' : 'from-slate-500/10'
  const gradientTo = isGold ? 'to-amber-900/5' : 'to-slate-900/5'
  const borderColor = isGold ? 'border-amber-500/30' : 'border-slate-500/30'
  const iconColor = isGold ? 'text-amber-400' : 'text-slate-300'
  const titleColor = isGold ? 'text-amber-300' : 'text-slate-200'
  const priceColor = isGold ? 'text-amber-400' : 'text-slate-300'
  const recoBg = isGold ? 'bg-amber-500/10 border-amber-500/30' : 'bg-slate-500/10 border-slate-500/30'
  const recoText = isGold ? 'text-amber-200' : 'text-slate-200'

  return (
    <div className={cn('rounded-xl bg-gradient-to-br border backdrop-blur-lg overflow-hidden hover:shadow-lg transition-all duration-300', gradientFrom, gradientTo, borderColor, isGold ? 'hover:shadow-amber-500/10' : 'hover:shadow-slate-500/10')}>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={cn('w-10 h-10 rounded-full flex items-center justify-center', isGold ? 'bg-amber-500/20' : 'bg-slate-500/20')}>
              <FiDollarSign className={cn('w-5 h-5', iconColor)} />
            </div>
            <div>
              <h3 className={cn('text-lg font-bold', titleColor)}>{isGold ? 'Gold' : 'Silver'}</h3>
              <p className={cn('text-xl font-bold', priceColor)}>{metal?.current_price ?? 'N/A'}</p>
            </div>
          </div>
          {getTrendIcon(metal?.price_trend ?? '')}
        </div>

        {/* Price Trend */}
        <div className="space-y-4">
          <div>
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Price Trend</p>
            <p className="text-sm text-slate-300 leading-relaxed">{metal?.price_trend ?? '-'}</p>
          </div>

          <div>
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Key Drivers</p>
            <div className="text-sm text-slate-300 leading-relaxed">{renderMarkdown(metal?.key_drivers ?? '')}</div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <FiInfo className="w-3 h-3 text-sky-400" />
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Current Impact</p>
            </div>
            <div className="text-sm text-slate-300 leading-relaxed">{renderMarkdown(metal?.current_impact_reason ?? '')}</div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <FiArrowUpRight className="w-3 h-3 text-emerald-400" />
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Future Trend</p>
            </div>
            <div className="text-sm text-slate-300 leading-relaxed">{renderMarkdown(metal?.future_trend_reason ?? '')}</div>
          </div>

          {/* Recommendation */}
          <div className={cn('rounded-lg border p-4', recoBg)}>
            <div className="flex items-center gap-1.5 mb-1.5">
              <FiTarget className={cn('w-4 h-4', iconColor)} />
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Recommendation</p>
            </div>
            <p className={cn('text-sm font-medium leading-relaxed', recoText)}>{metal?.investment_recommendation ?? '-'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function AgentStatusCard({ isActive }: { isActive: boolean }) {
  return (
    <div className="rounded-xl bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-slate-700/40 backdrop-blur-lg p-4">
      <div className="flex items-center gap-3">
        <div className={cn('w-2.5 h-2.5 rounded-full', isActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500')}>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-slate-300">Indian Market Analyst</p>
          <p className="text-[10px] text-slate-500">AI-Powered Stock & Metal Analysis</p>
        </div>
        <Badge className={cn('text-[10px] px-2 py-0.5', isActive ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-slate-600/20 text-slate-400 border border-slate-600/40')}>
          {isActive ? 'Analyzing' : 'Ready'}
        </Badge>
      </div>
    </div>
  )
}

// ============================================================================
// ERROR BOUNDARY
// ============================================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0f172a] text-slate-100">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-slate-400 mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-emerald-600 text-white rounded-md text-sm hover:bg-emerald-500 transition-colors">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================================
// MAIN PAGE
// ============================================================================

export default function Page() {
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'intraday' | 'short_term' | 'long_term'>('intraday')
  const [showSample, setShowSample] = useState(false)

  const data = showSample ? SAMPLE_DATA : analysisData

  const analyzeMarket = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await callAIAgent(
        'Analyze the current Indian stock market. Provide the best and safest stocks for intraday trading, short-term investment (1-4 weeks), and long-term investment (6+ months). Also analyze current gold and silver trends in India. For each recommendation, explain the current impact reason and future trend reason with specific news and data.',
        AGENT_ID
      )
      if (result.success && result.response?.result) {
        setAnalysisData(result.response.result as unknown as AnalysisData)
      } else {
        setError(result.error ?? 'Failed to get analysis. Please try again.')
      }
    } catch (err) {
      setError('An error occurred while analyzing the market. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  const tabs = [
    { key: 'intraday' as const, label: 'Intraday Picks', icon: <FiZap className="w-4 h-4" /> },
    { key: 'short_term' as const, label: 'Short-Term', icon: <FiClock className="w-4 h-4" /> },
    { key: 'long_term' as const, label: 'Long-Term', icon: <FiLayers className="w-4 h-4" /> },
  ]

  const currentPicks = activeTab === 'intraday'
    ? (Array.isArray(data?.intraday_picks) ? data.intraday_picks : [])
    : activeTab === 'short_term'
      ? (Array.isArray(data?.short_term_picks) ? data.short_term_picks : [])
      : (Array.isArray(data?.long_term_picks) ? data.long_term_picks : [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#131c31] to-[#1e293b] text-slate-100">
        {loading && <LoadingOverlay />}

        <ScrollArea className="h-screen">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8 pb-16">

            {/* ============================================= */}
            {/* HEADER */}
            {/* ============================================= */}
            <header className="relative">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                    <FiTrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-50 tracking-tight">Indian Market Intelligence</h1>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">AI-Powered Stock & Precious Metals Analysis</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-wrap">
                  {/* Sample Data Toggle */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Sample Data</span>
                    <Switch checked={showSample} onCheckedChange={setShowSample} className="data-[state=checked]:bg-emerald-600" />
                  </div>

                  {/* Analyze Button */}
                  <button onClick={analyzeMarket} disabled={loading} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:from-emerald-500 hover:to-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300">
                    {loading ? (
                      <>
                        <FiRefreshCw className="w-4 h-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <FiBarChart2 className="w-4 h-4" />
                        Analyze Market
                      </>
                    )}
                  </button>
                </div>
              </div>
            </header>

            {/* ============================================= */}
            {/* ERROR STATE */}
            {/* ============================================= */}
            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4 flex items-start gap-3">
                <FiAlertTriangle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-red-300">Analysis Failed</p>
                  <p className="text-sm text-red-400/80 mt-0.5">{error}</p>
                </div>
              </div>
            )}

            {/* ============================================= */}
            {/* HERO (when no data) */}
            {/* ============================================= */}
            {!data && !loading && !error && (
              <div className="rounded-2xl bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-slate-700/40 backdrop-blur-lg p-12 sm:p-16 text-center">
                <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 flex items-center justify-center mb-6 border border-emerald-500/20">
                  <FiBarChart2 className="w-10 h-10 text-emerald-400" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 mb-3">Ready to Analyze Indian Markets</h2>
                <p className="text-sm sm:text-base text-slate-400 max-w-lg mx-auto mb-8 leading-relaxed">
                  Get AI-powered analysis of stocks for intraday trading, short-term and long-term investments,
                  plus real-time gold and silver trends in India. Click the button above to start, or toggle Sample Data to preview.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl mx-auto">
                  {[
                    { icon: <FiZap className="w-5 h-5 text-emerald-400" />, label: 'Intraday Picks' },
                    { icon: <FiClock className="w-5 h-5 text-sky-400" />, label: 'Short-Term Picks' },
                    { icon: <FiLayers className="w-5 h-5 text-violet-400" />, label: 'Long-Term Picks' },
                    { icon: <FiDollarSign className="w-5 h-5 text-amber-400" />, label: 'Gold & Silver' },
                  ].map((item, idx) => (
                    <div key={idx} className="rounded-xl bg-slate-800/50 border border-slate-700/40 p-3 text-center">
                      <div className="flex justify-center mb-1.5">{item.icon}</div>
                      <p className="text-xs text-slate-400">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ============================================= */}
            {/* MARKET OVERVIEW */}
            {/* ============================================= */}
            {data?.market_overview && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <FiActivity className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-lg font-bold text-slate-100">Market Overview</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <MarketOverviewCard
                    icon={getTrendIcon(data.market_overview?.nifty_trend ?? '')}
                    title="Nifty 50"
                    content={data.market_overview?.nifty_trend ?? '-'}
                    colorClass={getSentimentColor(data.market_overview?.nifty_trend ?? '')}
                  />
                  <MarketOverviewCard
                    icon={getTrendIcon(data.market_overview?.sensex_trend ?? '')}
                    title="Sensex"
                    content={data.market_overview?.sensex_trend ?? '-'}
                    colorClass={getSentimentColor(data.market_overview?.sensex_trend ?? '')}
                  />
                  <MarketOverviewCard
                    icon={<FiBarChart2 className={cn('w-5 h-5', getSentimentColor(data.market_overview?.market_sentiment ?? ''))} />}
                    title="Sentiment"
                    content={data.market_overview?.market_sentiment ?? '-'}
                    colorClass={getSentimentColor(data.market_overview?.market_sentiment ?? '')}
                  />
                  <MarketOverviewCard
                    icon={<FiLayers className="w-5 h-5 text-sky-400" />}
                    title="FII/DII Activity"
                    content={data.market_overview?.fii_dii_activity ?? '-'}
                    colorClass="text-sky-300"
                  />
                  <MarketOverviewCard
                    icon={<FiInfo className="w-5 h-5 text-violet-400" />}
                    title="Key News"
                    content={data.market_overview?.key_news ?? '-'}
                    colorClass="text-violet-300"
                  />
                </div>
              </section>
            )}

            {/* ============================================= */}
            {/* STOCK PICKS TABS */}
            {/* ============================================= */}
            {data && (
              <section>
                <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                  <div className="flex items-center gap-2">
                    <FiTarget className="w-5 h-5 text-emerald-400" />
                    <h2 className="text-lg font-bold text-slate-100">Stock Recommendations</h2>
                  </div>

                  {/* Pill-style tabs */}
                  <div className="flex items-center gap-1 bg-slate-800/60 rounded-xl p-1 border border-slate-700/40">
                    {tabs.map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={cn(
                          'flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200',
                          activeTab === tab.key
                            ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-md shadow-emerald-500/20'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/40'
                        )}
                      >
                        {tab.icon}
                        <span className="hidden sm:inline">{tab.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tab description */}
                <p className="text-xs text-slate-500 mb-4">
                  {activeTab === 'intraday' && 'Quick trades for today. Enter and exit within market hours.'}
                  {activeTab === 'short_term' && 'Hold for 1-4 weeks based on momentum and sector trends.'}
                  {activeTab === 'long_term' && 'Invest for 6+ months based on fundamentals and growth potential.'}
                </p>

                {/* Stock Cards Grid */}
                {currentPicks.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                    {currentPicks.map((stock: any, idx: number) => (
                      <StockCard key={`${activeTab}-${idx}`} stock={stock} type={activeTab} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-800/40 border border-slate-700/30 p-8 text-center">
                    <FiBarChart2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">No {activeTab === 'intraday' ? 'intraday' : activeTab === 'short_term' ? 'short-term' : 'long-term'} picks available.</p>
                  </div>
                )}
              </section>
            )}

            {/* ============================================= */}
            {/* PRECIOUS METALS */}
            {/* ============================================= */}
            {data && (data?.gold_analysis || data?.silver_analysis) && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <FiDollarSign className="w-5 h-5 text-amber-400" />
                  <h2 className="text-lg font-bold text-slate-100">Precious Metals Analysis</h2>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <MetalCard metal={data?.gold_analysis} type="gold" />
                  <MetalCard metal={data?.silver_analysis} type="silver" />
                </div>
              </section>
            )}

            {/* ============================================= */}
            {/* DISCLAIMER */}
            {/* ============================================= */}
            {data?.disclaimer && (
              <div className="rounded-xl bg-slate-800/30 border border-slate-700/30 p-4 flex items-start gap-3">
                <FiAlertTriangle className="w-5 h-5 text-slate-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-500 leading-relaxed">{data.disclaimer}</p>
                  {data?.analysis_timestamp && (
                    <p className="text-[10px] text-slate-600 mt-2 flex items-center gap-1">
                      <FiClock className="w-3 h-3" />
                      Analysis generated: {data.analysis_timestamp}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* ============================================= */}
            {/* AGENT STATUS */}
            {/* ============================================= */}
            <AgentStatusCard isActive={loading} />

          </div>
        </ScrollArea>
      </div>
    </ErrorBoundary>
  )
}
