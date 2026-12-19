import React, { useEffect, useRef } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Plugin,
  Tooltip,
} from 'chart.js';
import { RotateCcw, X } from 'lucide-react';
import { StrainComparisonResult } from '../simulation/enzymeImpact';
import { PookieCharacter } from './PookieCharacters';

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip
);

const pookieBarBgPlugin: Plugin = {
  id: 'pookieBarBg',
  beforeDraw(chart) {
    const { ctx, chartArea } = chart;
    if (!chartArea) return;
    ctx.save();
    ctx.fillStyle = '#FFF9F7';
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

interface StrainComparisonModalProps {
  isOpen: boolean;
  comparison: StrainComparisonResult;
  onResetAll: () => void;
  onClose: () => void;
}

function formatDelta(delta: number, suffix = '%'): string {
  if (Math.abs(delta) < 0.05) return `0.0${suffix}`;
  return `${delta > 0 ? '+' : ''}${delta.toFixed(1)}${suffix}`;
}

export const StrainComparisonModal: React.FC<StrainComparisonModalProps> = ({
  isOpen,
  comparison,
  onResetAll,
  onClose,
}) => {
  const productCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fluxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const productChartRef = useRef<Chart | null>(null);
  const fluxChartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    if (!productCanvasRef.current || !fluxCanvasRef.current) return;

    const timesFont = {
      family: "'Times New Roman', Times, Georgia, serif",
      size: 12,
    };

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    productChartRef.current?.destroy();
    fluxChartRef.current?.destroy();

    const { products, keyFluxes } = comparison;

    productChartRef.current = new Chart(productCanvasRef.current, {
      type: 'bar',
      plugins: [pookieBarBgPlugin],
      data: {
        labels: ['Ethanol (g/L)', 'Terpene (g/L)', 'Lactate (g/L)'],
        datasets: [
          {
            label: 'Wild Type (100%)',
            data: [
              Number(products.ethanol.wt.toFixed(3)),
              Number(products.terpene.wt.toFixed(3)),
              Number(products.lactate.wt.toFixed(3)),
            ],
            backgroundColor: '#F4BFCB',
            borderColor: '#D47B92',
            borderWidth: 1.5,
            borderRadius: 10,
            borderSkipped: false,
          },
          {
            label: 'Engineered Strain',
            data: [
              Number(products.ethanol.eng.toFixed(3)),
              Number(products.terpene.eng.toFixed(3)),
              Number(products.lactate.eng.toFixed(3)),
            ],
            backgroundColor: '#BFDFF2',
            borderColor: '#5698C8',
            borderWidth: 1.5,
            borderRadius: 10,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: reducedMotion ? false : { duration: 480, easing: 'easeOutQuart' },
        scales: {
          x: {
            grid: { display: false },
            border: { color: '#F0DDE1' },
            ticks: { color: '#594A50', font: timesFont },
          },
          y: {
            beginAtZero: true,
            border: { color: '#F0DDE1' },
            title: {
              display: true,
              text: 'Concentration (g/L)',
              color: '#2E678F',
              font: { ...timesFont, weight: 700 },
            },
            grid: { color: 'rgba(226, 194, 204, 0.32)' },
            ticks: { color: '#927D83', font: { ...timesFont, size: 11 } },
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
              boxWidth: 9,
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

    const displayedFluxes = keyFluxes.slice(0, 8);
    fluxChartRef.current = new Chart(fluxCanvasRef.current, {
      type: 'bar',
      plugins: [pookieBarBgPlugin],
      data: {
        labels: displayedFluxes.map((f) => f.code),
        datasets: [
          {
            label: 'Wild Type Flux',
            data: displayedFluxes.map((f) => Number(f.wtRate.toFixed(2))),
            backgroundColor: '#D8C9F0',
            borderColor: '#8D6EC9',
            borderWidth: 1.5,
            borderRadius: 10,
            borderSkipped: false,
          },
          {
            label: 'Engineered Flux',
            data: displayedFluxes.map((f) => Number(f.engRate.toFixed(2))),
            backgroundColor: '#C5E5D1',
            borderColor: '#4DA67E',
            borderWidth: 1.5,
            borderRadius: 10,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: reducedMotion ? false : { duration: 480, easing: 'easeOutQuart' },
        scales: {
          x: {
            grid: { display: false },
            border: { color: '#F0DDE1' },
            ticks: { color: '#594A50', font: { ...timesFont, size: 11 } },
          },
          y: {
            beginAtZero: true,
            border: { color: '#F0DDE1' },
            title: {
              display: true,
              text: 'Flux (mmol/h)',
              color: '#2A724B',
              font: { ...timesFont, weight: 700 },
            },
            grid: { color: 'rgba(226, 194, 204, 0.32)' },
            ticks: { color: '#927D83', font: { ...timesFont, size: 11 } },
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
              boxWidth: 9,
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

    return () => {
      productChartRef.current?.destroy();
      fluxChartRef.current?.destroy();
      productChartRef.current = null;
      fluxChartRef.current = null;
    };
  }, [isOpen, comparison]);

  if (!isOpen) return null;

  const { products, physiology, enzymeComparisons, horizonHours, hasModifications } =
    comparison;

  const deltaCardTints = [
    'from-[#EEF7FD] to-[#FFFCF9] border-[#C6E2F3]',
    'from-[#F5F0FC] to-[#FFFCF9] border-[#DFD2F2]',
    'from-[#FDF1F4] to-[#FFFCF9] border-[#F2CCD6]',
    'from-[#FEF8E4] to-[#FFFCF9] border-[#F2DF9F]',
    'from-[#EEF9F2] to-[#FFFCF9] border-[#C5E5D1]',
  ];

  return (
    <div
      id="strainComparisonModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="strain-comparison-title"
      data-testid="strain-comparison-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-[#594A50]/35 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 z-50"
    >
      <div className="pookie-enter bg-[#FFF8F0] border-2 border-[#F0DDE1] rounded-[26px] max-w-4xl w-full p-5 sm:p-6 shadow-[0_24px_60px_-12px_rgba(180,130,148,0.42)] relative max-h-[90vh] flex flex-col">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close strain comparison modal"
          className="pookie-pill-btn absolute top-4 right-4 p-2 bg-[#FFFCF9] border border-[#F0DDE1] text-[#927D83] hover:text-[#594A50] hover:bg-[#FFF2F4] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5 border-b border-[#F0DDE1] pb-3.5 mb-4 pr-10 shrink-0">
          <div className="w-12 h-12 rounded-[16px] bg-gradient-to-br from-[#BFDFF2]/75 to-[#D8C9F0]/65 border-[1.5px] border-[#C6E2F3] flex items-center justify-center shrink-0">
            <PookieCharacter id="scientist_boy" size={38} className="pookie-bob" />
          </div>
          <div>
            <h3
              id="strain-comparison-title"
              className="text-[20px] font-bold text-[#594A50]"
            >
              Wild Type vs Engineered Strain Comparison
            </h3>
            <p className="text-[12.5px] text-[#927D83]">
              Paired kinetic horizon ({horizonHours.toFixed(1)} h) under identical bioreactor feed and oxygen settings
              {!hasModifications ? ' · No enzyme modifications active (baseline 100%)' : ''}
            </p>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto pr-1 flex-1 space-y-5 text-[#594A50]">
          {/* Pastel Summary Delta Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              {
                label: 'Ethanol Titer',
                wt: `${products.ethanol.wt.toFixed(2)} g/L`,
                eng: `${products.ethanol.eng.toFixed(2)} g/L`,
                delta: formatDelta(products.ethanol.deltaPct),
                positive: products.ethanol.deltaPct >= 0,
                neutral: Math.abs(products.ethanol.deltaPct) < 0.05,
              },
              {
                label: 'Terpene (Mev)',
                wt: `${products.terpene.wt.toFixed(2)} g/L`,
                eng: `${products.terpene.eng.toFixed(2)} g/L`,
                delta: formatDelta(products.terpene.deltaPct),
                positive: products.terpene.deltaPct >= 0,
                neutral: Math.abs(products.terpene.deltaPct) < 0.05,
              },
              {
                label: 'Lactate Titer',
                wt: `${products.lactate.wt.toFixed(2)} g/L`,
                eng: `${products.lactate.eng.toFixed(2)} g/L`,
                delta: formatDelta(products.lactate.deltaPct),
                positive: products.lactate.deltaPct <= 0,
                neutral: Math.abs(products.lactate.deltaPct) < 0.05,
              },
              {
                label: 'ATP Charge',
                wt: `${physiology.atp.wt.toFixed(0)}%`,
                eng: `${physiology.atp.eng.toFixed(0)}%`,
                delta: formatDelta(physiology.atp.delta, ' pts'),
                positive: physiology.atp.delta >= 0,
                neutral: Math.abs(physiology.atp.delta) < 0.05,
              },
              {
                label: 'Biomass / Growth',
                wt: `${physiology.biomass.wt.toFixed(2)} g/L`,
                eng: `${physiology.biomass.eng.toFixed(2)} g/L`,
                delta: formatDelta(physiology.biomass.deltaPct),
                positive: physiology.biomass.deltaPct >= 0,
                neutral: Math.abs(physiology.biomass.deltaPct) < 0.05,
              },
            ].map((card, i) => (
              <div
                key={card.label}
                className={`bg-gradient-to-b ${deltaCardTints[i]} border-[1.5px] rounded-[18px] p-3 shadow-[0_4px_12px_-6px_rgba(208,152,168,0.25)]`}
              >
                <p className="text-[11px] font-bold text-[#927D83]">
                  {card.label}
                </p>
                <p className="text-[16px] font-mono font-bold text-[#594A50] mt-0.5">
                  {card.eng}
                </p>
                <div className="flex items-center justify-between gap-1 mt-1 text-[10.5px] font-mono">
                  <span className="text-[#927D83]">WT {card.wt}</span>
                  <span
                    className={`font-bold px-1.5 py-0.5 rounded-full bg-[#FFFCF9] border ${
                      card.neutral
                        ? 'text-[#927D83] border-[#F0DDE1]'
                        : card.positive
                        ? 'text-[#2A724B] border-[#B4DEC3]'
                        : 'text-[#96364D] border-[#EEB8C5]'
                    }`}
                  >
                    {card.delta}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Rounded Pastel Comparison Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-[#FFFCF9] border-[1.5px] border-[#F0DDE1] rounded-[20px] p-4 shadow-[0_6px_18px_-8px_rgba(208,152,168,0.22)]">
              <div className="flex items-center gap-2 mb-2">
                <PookieCharacter id="kitten" size={24} className="pookie-bob" />
                <h4 className="text-[14px] font-bold text-[#594A50]">
                  Target Product Titer Comparison
                </h4>
              </div>
              <div className="h-[220px] w-full relative">
                <canvas
                  id="strainProductComparisonChart"
                  ref={productCanvasRef}
                />
              </div>
            </div>

            <div className="bg-[#FFFCF9] border-[1.5px] border-[#F0DDE1] rounded-[20px] p-4 shadow-[0_6px_18px_-8px_rgba(182,160,224,0.22)]">
              <div className="flex items-center gap-2 mb-2">
                <PookieCharacter id="hamster" size={24} className="pookie-bob" />
                <h4 className="text-[14px] font-bold text-[#594A50]">
                  Key Pathway Reaction Fluxes (mmol/h)
                </h4>
              </div>
              <div className="h-[220px] w-full relative">
                <canvas
                  id="strainFluxComparisonChart"
                  ref={fluxCanvasRef}
                />
              </div>
            </div>
          </div>

          {/* Enzyme Regulation Table */}
          <div>
            <h4 className="text-[15px] font-bold text-[#594A50] mb-2">
              Enzyme Activity &amp; Metabolic Flux Comparison
            </h4>
            <div className="overflow-x-auto border-[1.5px] border-[#F0DDE1] rounded-[18px] bg-[#FFFCF9]">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead className="bg-[#FFF2F4] text-[#927D83] text-[11.5px]">
                  <tr>
                    <th className="py-2.5 px-3 border-b border-[#F0DDE1] font-bold">
                      Enzyme
                    </th>
                    <th className="py-2.5 px-3 border-b border-[#F0DDE1] text-right font-bold">
                      Normal Activity
                    </th>
                    <th className="py-2.5 px-3 border-b border-[#F0DDE1] text-right font-bold">
                      Modified Activity
                    </th>
                    <th className="py-2.5 px-3 border-b border-[#F0DDE1] text-right font-bold">
                      Original Flux
                    </th>
                    <th className="py-2.5 px-3 border-b border-[#F0DDE1] text-right font-bold">
                      Modified Flux
                    </th>
                    <th className="py-2.5 px-3 border-b border-[#F0DDE1] text-right font-bold">
                      Flux Δ%
                    </th>
                    <th className="py-2.5 px-3 border-b border-[#F0DDE1] font-bold">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5E7EA] bg-[#FFFCF9]">
                  {enzymeComparisons.map((row) => {
                    const statusBadge =
                      row.status === 'ko'
                        ? {
                            label: 'Knocked Out',
                            cls: 'bg-[#F4BFCB]/65 text-[#8A2F44] border-[#E39AAE]',
                          }
                        : row.status === 'reduced'
                        ? {
                            label: 'Reduced',
                            cls: 'bg-[#F7E3A5]/70 text-[#856117] border-[#E5C970]',
                          }
                        : row.status === 'increased'
                        ? {
                            label: 'Increased',
                            cls: 'bg-[#C5E5D1]/75 text-[#226641] border-[#96CEAB]',
                          }
                        : {
                            label: 'Normal',
                            cls: 'bg-[#FFF2F4] text-[#927D83] border-[#F0DDE1]',
                          };

                    return (
                      <tr key={row.id} className="hover:bg-[#FFF8F5]">
                        <td className="py-2 px-3 font-semibold text-[#594A50]">
                          {row.name}{' '}
                          <span className="font-mono text-[11.5px] text-[#927D83]">
                            ({row.code})
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-[#927D83]">
                          {row.normalActivityPct}%
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-[#594A50]">
                          {row.isKO ? '0%' : `${row.currentActivityPct}%`}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-[#927D83]">
                          {row.wtFlux.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-[#2E678F]">
                          {row.engFlux.toFixed(2)}
                        </td>
                        <td
                          className={`py-2 px-3 text-right font-mono font-bold ${
                            Math.abs(row.fluxDeltaPct) < 0.05
                              ? 'text-[#927D83]'
                              : row.fluxDeltaPct > 0
                              ? 'text-[#2A724B]'
                              : 'text-[#96364D]'
                          }`}
                        >
                          {formatDelta(row.fluxDeltaPct)}
                        </td>
                        <td className="py-2 px-3">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${statusBadge.cls}`}
                          >
                            {statusBadge.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3.5 border-t border-[#F0DDE1] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetAll}
            className="pookie-pill-btn px-4 py-1.5 bg-[#FFFCF9] hover:bg-[#FFF2F4] border-[1.5px] border-[#F0DDE1] text-[#594A50] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#927D83]" aria-hidden="true" />
            <span>Reset All Enzymes to 100%</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="pookie-pill-btn px-5 py-1.5 bg-[#BFDFF2] hover:bg-[#ACD4EC] text-[#2A5E82] font-bold text-[13.5px] cursor-pointer border-[1.5px] border-[#96C7E6]"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
