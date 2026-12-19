import React, { useEffect, useRef } from 'react';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Legend,
  Tooltip,
  Filler,
  Plugin,
} from 'chart.js';
import { GitCompare, Maximize2, Minimize2, Sparkles } from 'lucide-react';
import { SimData } from '../simulation/kinetics';
import { StrainComparisonResult } from '../simulation/enzymeImpact';
import { PATHWAY_ANALYTICS_CONTEXT } from '../simulation/pathwayImages';
import { DedicatedPathwayId } from '../simulation/pathwayViews';
import { PookieCharacter } from './PookieCharacters';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Legend,
  Tooltip,
  Filler
);

const pookiePlotBgPlugin: Plugin = {
  id: 'pookiePlotBg',
  beforeDraw(chart, _args, opts) {
    const { ctx, chartArea } = chart;
    if (!chartArea) return;
    ctx.save();
    ctx.fillStyle = (opts?.color as string) || '#FFF9F7';
    const r = 12;
    const { left, top, width, height } = chartArea;
    ctx.beginPath();
    ctx.moveTo(left + r, top);
    ctx.lineTo(left + width - r, top);
    ctx.quadraticCurveTo(left + width, top, left + width, top + r);
    ctx.lineTo(left + width, top + height - r);
    ctx.quadraticCurveTo(left + width, top + height, left + width - r, top + height);
    ctx.lineTo(left + r, top + height);
    ctx.quadraticCurveTo(left, top + height, left, top + height - r);
    ctx.lineTo(left, top + r);
    ctx.quadraticCurveTo(left, top, left + r, top);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
};

export interface ChartHistory {
  labels: string[];
  eth: number[];
  mev: number[];
  lac: number[];
  atp: number[];
  pyr: number[];
}

interface AnalyticsPanelProps {
  simData: SimData;
  history: ChartHistory;
  activePathwayId?: DedicatedPathwayId | 'all';
  strainComparison?: StrainComparisonResult;
  onOpenStrainComparison?: () => void;
  fullscreenChart?: 'yield' | 'energy' | null;
  onToggleChartFullscreen?: (chart: 'yield' | 'energy') => void;
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({
  simData,
  history,
  activePathwayId = 'all',
  strainComparison,
  onOpenStrainComparison,
  fullscreenChart = null,
  onToggleChartFullscreen,
}) => {
  const yieldCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const energyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const yieldChartRef = useRef<Chart | null>(null);
  const energyChartRef = useRef<Chart | null>(null);
  const yieldWrapperRef = useRef<HTMLDivElement | null>(null);
  const energyWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!yieldCanvasRef.current || !energyCanvasRef.current) return;

    const timesFont = {
      family: "'Times New Roman', Times, Georgia, serif",
      size: 11.5,
    };

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const yieldChart = new Chart(yieldCanvasRef.current, {
      type: 'line',
      plugins: [pookiePlotBgPlugin],
      data: {
        labels: [...history.labels],
        datasets: [
          {
            label: 'Ethanol (g/L)',
            data: [...history.eth],
            borderColor: '#5698C8',
            backgroundColor: 'rgba(191, 223, 242, 0.34)',
            pointBackgroundColor: '#BFDFF2',
            pointBorderColor: '#FFFCF9',
            pointBorderWidth: 1.5,
            borderWidth: 2.6,
            fill: true,
            tension: 0.42,
            pointRadius: 2.4,
            pointHoverRadius: 5.5,
          },
          {
            label: 'Terpene (g/L)',
            data: [...history.mev],
            borderColor: '#8D6EC9',
            backgroundColor: 'rgba(216, 201, 240, 0.28)',
            pointBackgroundColor: '#D8C9F0',
            pointBorderColor: '#FFFCF9',
            pointBorderWidth: 1.5,
            borderWidth: 2.6,
            fill: true,
            tension: 0.42,
            pointRadius: 2.4,
            pointHoverRadius: 5.5,
          },
          {
            label: 'Lactate (g/L)',
            data: [...history.lac],
            borderColor: '#D46D8A',
            backgroundColor: 'rgba(244, 191, 203, 0.2)',
            pointBackgroundColor: '#F4BFCB',
            pointBorderColor: '#FFFCF9',
            pointBorderWidth: 1.5,
            borderWidth: 2.2,
            borderDash: [5, 4],
            fill: false,
            tension: 0.42,
            pointRadius: 2,
            pointHoverRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: reducedMotion ? false : { duration: 480, easing: 'easeOutQuart' },
        interaction: {
          mode: 'index',
          intersect: false,
        },
        scales: {
          x: {
            display: true,
            border: { color: '#F0DDE1' },
            title: {
              display: true,
              text: 'Time (h)',
              color: '#927D83',
              font: { ...timesFont, size: 11, weight: 700 },
            },
            grid: { color: 'rgba(226, 194, 204, 0.3)', tickLength: 4 },
            ticks: {
              color: '#927D83',
              maxTicksLimit: 6,
              font: { ...timesFont, size: 10.5 },
            },
          },
          y: {
            display: true,
            beginAtZero: true,
            border: { color: '#F0DDE1' },
            title: {
              display: true,
              text: 'Titer (g/L)',
              color: '#2E678F',
              font: { ...timesFont, size: 11, weight: 700 },
            },
            grid: { color: 'rgba(226, 194, 204, 0.34)', tickLength: 4 },
            ticks: {
              color: '#927D83',
              font: { ...timesFont, size: 10.5 },
            },
          },
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'start',
            labels: {
              color: '#594A50',
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 8,
              boxHeight: 8,
              padding: 10,
              font: timesFont,
            },
          },
          tooltip: {
            backgroundColor: '#FFFCF9',
            borderColor: '#F0DDE1',
            borderWidth: 1.5,
            cornerRadius: 12,
            padding: 10,
            titleColor: '#594A50',
            bodyColor: '#927D83',
            titleFont: { ...timesFont, weight: 700 },
            bodyFont: timesFont,
          },
        },
      },
    });

    const energyChart = new Chart(energyCanvasRef.current, {
      type: 'line',
      plugins: [pookiePlotBgPlugin],
      data: {
        labels: [...history.labels],
        datasets: [
          {
            label: 'ATP Level (%)',
            data: [...history.atp],
            borderColor: '#D9944F',
            backgroundColor: 'rgba(247, 227, 165, 0.36)',
            pointBackgroundColor: '#F7E3A5',
            pointBorderColor: '#FFFCF9',
            pointBorderWidth: 1.5,
            borderWidth: 2.6,
            fill: true,
            tension: 0.42,
            pointRadius: 2.4,
            pointHoverRadius: 5.5,
            yAxisID: 'y',
          },
          {
            label: 'Pyruvate (mM)',
            data: [...history.pyr],
            borderColor: '#4DA67E',
            backgroundColor: 'rgba(197, 229, 209, 0.34)',
            pointBackgroundColor: '#C5E5D1',
            pointBorderColor: '#FFFCF9',
            pointBorderWidth: 1.5,
            borderWidth: 2.6,
            fill: true,
            tension: 0.42,
            pointRadius: 2.4,
            pointHoverRadius: 5.5,
            yAxisID: 'y1',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: reducedMotion ? false : { duration: 480, easing: 'easeOutQuart' },
        interaction: {
          mode: 'index',
          intersect: false,
        },
        scales: {
          x: {
            display: true,
            border: { color: '#F0DDE1' },
            title: {
              display: true,
              text: 'Time (h)',
              color: '#927D83',
              font: { ...timesFont, size: 11, weight: 700 },
            },
            grid: { color: 'rgba(226, 194, 204, 0.3)', tickLength: 4 },
            ticks: {
              color: '#927D83',
              maxTicksLimit: 6,
              font: { ...timesFont, size: 10.5 },
            },
          },
          y: {
            type: 'linear',
            position: 'left',
            min: 0,
            max: 100,
            border: { color: '#F0DDE1' },
            title: {
              display: true,
              text: 'ATP (%)',
              color: '#96502D',
              font: { ...timesFont, size: 11, weight: 700 },
            },
            grid: { color: 'rgba(226, 194, 204, 0.34)', tickLength: 4 },
            ticks: {
              color: '#927D83',
              font: { ...timesFont, size: 10.5 },
            },
          },
          y1: {
            type: 'linear',
            position: 'right',
            beginAtZero: true,
            border: { color: '#F0DDE1' },
            title: {
              display: true,
              text: 'Pyruvate (mM)',
              color: '#2A724B',
              font: { ...timesFont, size: 11, weight: 700 },
            },
            grid: { drawOnChartArea: false },
            ticks: {
              color: '#927D83',
              font: { ...timesFont, size: 10.5 },
            },
          },
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'start',
            labels: {
              color: '#594A50',
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 8,
              boxHeight: 8,
              padding: 10,
              font: timesFont,
            },
          },
          tooltip: {
            backgroundColor: '#FFFCF9',
            borderColor: '#F0DDE1',
            borderWidth: 1.5,
            cornerRadius: 12,
            padding: 10,
            titleColor: '#594A50',
            bodyColor: '#927D83',
            titleFont: { ...timesFont, weight: 700 },
            bodyFont: timesFont,
          },
        },
      },
    });

    yieldChartRef.current = yieldChart;
    energyChartRef.current = energyChart;

    (window as unknown as Record<string, unknown>).yieldChart = yieldChart;
    (window as unknown as Record<string, unknown>).energyChart = energyChart;

    const resizeObserver = new ResizeObserver(() => {
      yieldChart.resize();
      energyChart.resize();
    });
    if (yieldWrapperRef.current) resizeObserver.observe(yieldWrapperRef.current);
    if (energyWrapperRef.current) resizeObserver.observe(energyWrapperRef.current);

    return () => {
      resizeObserver.disconnect();
      yieldChart.destroy();
      energyChart.destroy();
    };
  }, []);

  useEffect(() => {
    const yc = yieldChartRef.current;
    const ec = energyChartRef.current;
    if (!yc || !ec) return;

    yc.data.labels = [...history.labels];
    yc.data.datasets[0].data = [...history.eth];
    yc.data.datasets[1].data = [...history.mev];
    yc.data.datasets[2].data = [...history.lac];
    yc.update('none');

    ec.data.labels = [...history.labels];
    ec.data.datasets[0].data = [...history.atp];
    ec.data.datasets[1].data = [...history.pyr];
    ec.update('none');
  }, [history]);

  const atpChargeLabel =
    simData.atpLevel >= 70
      ? 'High Energy'
      : simData.atpLevel >= 45
      ? 'Moderate'
      : 'Low Energy';

  const redoxLabel =
    simData.nadhRatio > 2.0
      ? 'Reduced'
      : simData.nadhRatio < 0.8
      ? 'Oxidized'
      : 'Balanced';

  const pathwayContext =
    activePathwayId !== 'all'
      ? PATHWAY_ANALYTICS_CONTEXT[activePathwayId]
      : null;

  return (
    <div className="flex flex-col gap-4">
      {pathwayContext && (
        <section
          aria-label="Pathway analytics focus"
          className="bg-gradient-to-r from-[#FFF8F0] to-[#FCEEF2] border-[1.5px] border-[#F0DDE1] rounded-[20px] px-3.5 py-3 flex items-center justify-between gap-2 shadow-[0_8px_22px_-8px_rgba(208,152,168,0.28)]"
        >
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-[#594A50] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C1627B] shrink-0" aria-hidden="true" />
              <span>{pathwayContext.pathwayTitle}</span>
            </p>
            <p className="text-[11.5px] text-[#594A50]/85 mt-1 leading-snug">
              {pathwayContext.keyOutputs}
            </p>
            <p className="text-[11px] text-[#927D83] mt-0.5 leading-snug">
              {pathwayContext.cofactorNote}
            </p>
          </div>
          <div className="bg-[#FFFCF9] border border-[#F0DDE1] rounded-[14px] p-1 shrink-0">
            <PookieCharacter id="capybara" size={34} className="pookie-bob" />
          </div>
        </section>
      )}

      {/* 4 Soft Pastel Rounded KPI Cards */}
      <section
        aria-label="Live metabolic performance metrics"
        className="grid grid-cols-2 gap-3"
      >
        {/* Target Production — Baby Blue */}
        <div className="bg-gradient-to-br from-[#EEF7FD] to-[#FFFCF9] border-[1.5px] border-[#C6E2F3] rounded-[20px] p-3.5 shadow-[0_6px_18px_-6px_rgba(145,198,232,0.38)] relative overflow-hidden">
          <p className="text-[11.5px] font-bold text-[#2E678F]">
            Target Yield
          </p>
          <p
            id="targetYieldMetric"
            className="text-[23px] font-bold font-mono text-[#2A5E82] mt-1 leading-tight"
          >
            {simData.targetYield.toFixed(2)}
            <span className="text-[11px] font-normal text-[#927D83] ml-1">
              g/L
            </span>
          </p>
          <p
            id="targetYieldRate"
            className="text-[10.5px] font-mono font-bold text-[#2A724B] mt-1.5 inline-block px-2 py-0.5 rounded-full bg-[#FFFCF9]/90 border border-[#D4E9F6]"
          >
            +{simData.targetYieldRate.toFixed(2)} g/L/h
          </p>
        </div>

        {/* Biomass Growth Rate — Mint Green */}
        <div className="bg-gradient-to-br from-[#EEF9F2] to-[#FFFCF9] border-[1.5px] border-[#C5E5D1] rounded-[20px] p-3.5 shadow-[0_6px_18px_-6px_rgba(150,208,173,0.36)]">
          <p className="text-[11.5px] font-bold text-[#2A724B]">
            Biomass (μ)
          </p>
          <p
            id="growthRateMetric"
            className="text-[23px] font-bold font-mono text-[#236341] mt-1 leading-tight"
          >
            {simData.growthRate.toFixed(2)}
            <span className="text-[11px] font-normal text-[#927D83] ml-1">
              h⁻¹
            </span>
          </p>
          <p className="text-[10.5px] font-bold text-[#2A724B] mt-1.5 inline-block px-2 py-0.5 rounded-full bg-[#FFFCF9]/90 border border-[#D5EBDD]">
            Growth Rate
          </p>
        </div>

        {/* ATP Level — Butter Yellow */}
        <div className="bg-gradient-to-br from-[#FEF8E4] to-[#FFFCF9] border-[1.5px] border-[#F2DF9F] rounded-[20px] p-3.5 shadow-[0_6px_18px_-6px_rgba(230,202,115,0.36)]">
          <p className="text-[11.5px] font-bold text-[#856117]">ATP Level</p>
          <p
            id="atpLevelMetric"
            className={`text-[23px] font-bold font-mono mt-1 leading-tight ${
              simData.atpLevel < 45 ? 'text-[#96364D]' : 'text-[#7F5D14]'
            }`}
          >
            {simData.atpLevel.toFixed(0)}%
            <span className="text-[11px] font-normal text-[#927D83] ml-1">
              ATP
            </span>
          </p>
          <p
            className={`text-[10.5px] font-bold mt-1.5 inline-block px-2 py-0.5 rounded-full bg-[#FFFCF9]/90 border ${
              simData.atpLevel < 45
                ? 'text-[#96364D] border-[#EEB8C5]'
                : 'text-[#856117] border-[#F4E6B8]'
            }`}
          >
            {atpChargeLabel}
          </p>
        </div>

        {/* NADH/NAD+ Ratio — Lavender */}
        <div className="bg-gradient-to-br from-[#F4EEFC] to-[#FFFCF9] border-[1.5px] border-[#DFD2F2] rounded-[20px] p-3.5 shadow-[0_6px_18px_-6px_rgba(182,160,224,0.36)]">
          <p className="text-[11.5px] font-bold text-[#5E4494]">
            NADH / NAD⁺
          </p>
          <p
            id="nadphMetric"
            className="text-[23px] font-bold font-mono text-[#563C8C] mt-1 leading-tight"
          >
            {simData.nadhRatio.toFixed(2)}
          </p>
          <p className="text-[10.5px] font-bold text-[#5E4494] mt-1.5 inline-block px-2 py-0.5 rounded-full bg-[#FFFCF9]/90 border border-[#E7DFF5]">
            {redoxLabel}
          </p>
        </div>
      </section>

      {/* Chart 1: Production Dynamics */}
      <section
        aria-labelledby="yield-chart-heading"
        className={
          fullscreenChart === 'yield'
            ? 'fixed inset-0 z-40 pookie-page-bg p-4 sm:p-6 flex flex-col'
            : 'bg-gradient-to-b from-[#FFFCF9] to-[#FFF6F8] border-[1.5px] border-[#F0DDE1] rounded-[22px] p-4 shadow-[0_10px_24px_-8px_rgba(208,152,168,0.28)]'
        }
      >
        <div className="flex items-center justify-between gap-2 mb-2.5 shrink-0 min-w-0 border-b border-[#F4E3E7] pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <PookieCharacter id="bunny" size={26} className="pookie-bob shrink-0" />
            <h3
              id="yield-chart-heading"
              className="text-[13.5px] font-bold text-[#594A50] min-w-0 truncate"
            >
              Production Dynamics
            </h3>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10.5px] font-bold text-[#964259] bg-[#F4BFCB]/35 px-2 py-0.5 rounded-full whitespace-nowrap hidden sm:inline">
              g/L
            </span>
            {onToggleChartFullscreen && (
              <button
                type="button"
                onClick={() => onToggleChartFullscreen('yield')}
                aria-pressed={fullscreenChart === 'yield'}
                aria-label={
                  fullscreenChart === 'yield'
                    ? 'Exit fullscreen for Production Dynamics chart'
                    : 'Enter fullscreen for Production Dynamics chart'
                }
                title={
                  fullscreenChart === 'yield'
                    ? 'Exit Fullscreen (Esc)'
                    : 'Fullscreen Chart'
                }
                className="pookie-pill-btn p-1.5 bg-[#FFFCF9] hover:bg-[#FFF2F4] border border-[#F0DDE1] text-[#927D83] hover:text-[#2E678F] inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              >
                {fullscreenChart === 'yield' ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Exit</span>
                  </>
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
        <div
          ref={yieldWrapperRef}
          className={
            fullscreenChart === 'yield'
              ? 'flex-1 min-h-[320px] w-full relative bg-[#FFFCF9] border-[1.5px] border-[#F0DDE1] rounded-[20px] p-4 shadow-sm'
              : 'h-[234px] w-full relative'
          }
        >
          <canvas id="yieldChart" ref={yieldCanvasRef} />
        </div>
      </section>

      {/* Chart 2: Energy and Cofactor Pools */}
      <section
        aria-labelledby="energy-chart-heading"
        className={
          fullscreenChart === 'energy'
            ? 'fixed inset-0 z-40 pookie-page-bg p-4 sm:p-6 flex flex-col'
            : 'bg-gradient-to-b from-[#FFFCF9] to-[#FFF7F1] border-[1.5px] border-[#F3DFD2] rounded-[22px] p-4 shadow-[0_10px_24px_-8px_rgba(228,185,156,0.28)]'
        }
      >
        <div className="flex items-center justify-between gap-2 mb-2.5 shrink-0 min-w-0 border-b border-[#F6E8DE] pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <PookieCharacter id="duckling" size={26} className="pookie-bob shrink-0" />
            <h3
              id="energy-chart-heading"
              className="text-[13.5px] font-bold text-[#594A50] min-w-0 whitespace-nowrap"
            >
              Energy &amp; Cofactors
            </h3>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10.5px] font-bold text-[#8F4D2A] bg-[#F4CFB8]/45 px-2 py-0.5 rounded-full whitespace-nowrap hidden sm:inline">
              ATP
            </span>
            {onToggleChartFullscreen && (
              <button
                type="button"
                onClick={() => onToggleChartFullscreen('energy')}
                aria-pressed={fullscreenChart === 'energy'}
                aria-label={
                  fullscreenChart === 'energy'
                    ? 'Exit fullscreen for Energy and Cofactors chart'
                    : 'Enter fullscreen for Energy and Cofactors chart'
                }
                title={
                  fullscreenChart === 'energy'
                    ? 'Exit Fullscreen (Esc)'
                    : 'Fullscreen Chart'
                }
                className="pookie-pill-btn p-1.5 bg-[#FFFCF9] hover:bg-[#FDF3EC] border border-[#F3DFD2] text-[#927D83] hover:text-[#96502D] inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              >
                {fullscreenChart === 'energy' ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Exit</span>
                  </>
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
        <div
          ref={energyWrapperRef}
          className={
            fullscreenChart === 'energy'
              ? 'flex-1 min-h-[320px] w-full relative bg-[#FFFCF9] border-[1.5px] border-[#F3DFD2] rounded-[20px] p-4 shadow-sm'
              : 'h-[234px] w-full relative'
          }
        >
          <canvas id="energyChart" ref={energyCanvasRef} />
        </div>
      </section>

      {/* Wild Type vs Engineered Strain Summary Card */}
      {strainComparison && (
        <section
          aria-labelledby="strain-comparison-card-heading"
          className="bg-gradient-to-b from-[#F5F0FC] to-[#FFFCF9] border-[1.5px] border-[#DFD2F2] rounded-[22px] p-4 space-y-3 shadow-[0_10px_24px_-8px_rgba(182,160,224,0.3)]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#EDE5FA] pb-2">
            <h3
              id="strain-comparison-card-heading"
              className="text-[14px] font-bold text-[#594A50] inline-flex items-center gap-1.5"
            >
              <GitCompare className="w-4 h-4 text-[#624798]" aria-hidden="true" />
              <span>WT vs Engineered</span>
            </h3>
            <span
              className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${
                strainComparison.hasModifications
                  ? 'bg-[#BFDFF2]/70 text-[#2E678F] border-[#9CC8E6]'
                  : 'bg-[#FFFCF9] text-[#927D83] border-[#F0DDE1]'
              }`}
            >
              {strainComparison.hasModifications ? 'Modified' : 'Baseline'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center font-mono">
            <div className="bg-[#FFFCF9] border border-[#E7DFF5] rounded-[14px] p-2">
              <span className="block text-[10px] text-[#927D83]">Ethanol Δ</span>
              <span
                className={`text-[12.5px] font-bold ${
                  Math.abs(strainComparison.products.ethanol.deltaPct) < 0.05
                    ? 'text-[#927D83]'
                    : strainComparison.products.ethanol.deltaPct > 0
                    ? 'text-[#2A724B]'
                    : 'text-[#96364D]'
                }`}
              >
                {strainComparison.products.ethanol.deltaPct >= 0 ? '+' : ''}
                {strainComparison.products.ethanol.deltaPct.toFixed(1)}%
              </span>
            </div>
            <div className="bg-[#FFFCF9] border border-[#E7DFF5] rounded-[14px] p-2">
              <span className="block text-[10px] text-[#927D83]">Terpene Δ</span>
              <span
                className={`text-[12.5px] font-bold ${
                  Math.abs(strainComparison.products.terpene.deltaPct) < 0.05
                    ? 'text-[#927D83]'
                    : strainComparison.products.terpene.deltaPct > 0
                    ? 'text-[#2A724B]'
                    : 'text-[#96364D]'
                }`}
              >
                {strainComparison.products.terpene.deltaPct >= 0 ? '+' : ''}
                {strainComparison.products.terpene.deltaPct.toFixed(1)}%
              </span>
            </div>
            <div className="bg-[#FFFCF9] border border-[#E7DFF5] rounded-[14px] p-2">
              <span className="block text-[10px] text-[#927D83]">ATP Δ</span>
              <span
                className={`text-[12.5px] font-bold ${
                  Math.abs(strainComparison.physiology.atp.delta) < 0.05
                    ? 'text-[#927D83]'
                    : strainComparison.physiology.atp.delta > 0
                    ? 'text-[#2A724B]'
                    : 'text-[#96364D]'
                }`}
              >
                {strainComparison.physiology.atp.delta >= 0 ? '+' : ''}
                {strainComparison.physiology.atp.delta.toFixed(0)} pts
              </span>
            </div>
          </div>

          {onOpenStrainComparison && (
            <button
              type="button"
              onClick={onOpenStrainComparison}
              data-testid="open-strain-comparison-btn"
              className="pookie-pill-btn w-full py-2 px-3 bg-[#D8C9F0]/80 hover:bg-[#D8C9F0] border-[1.5px] border-[#C1ACE6] text-[#59408A] text-[12.5px] font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open Strain Comparison</span>
            </button>
          )}
        </section>
      )}
    </div>
  );
};
