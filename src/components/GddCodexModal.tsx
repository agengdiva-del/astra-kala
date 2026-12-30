import React, { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { GDD_SECTIONS } from '../data/gddData';

interface GddCodexModalProps {
  onClose: () => void;
}

export const GddCodexModal: React.FC<GddCodexModalProps> = ({ onClose }) => {
  const [activeId, setActiveId] = useState<string>(GDD_SECTIONS[0].id);
  const activeSection = GDD_SECTIONS.find((s) => s.id === activeId) || GDD_SECTIONS[0];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-3 md:p-6">
      <div className="w-full max-w-6xl h-[90vh] flex flex-col bg-[#0e0e13] border border-amber-500/35 rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-800 bg-[#13131a]">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <h2 className="font-display text-base md:text-lg font-bold text-amber-200">
                Astra Kala: Wasiat Langit — Dokumen Desain Game AAA (GDD)
              </h2>
              <p className="text-xs text-stone-400">
                Arsip Konsep Orisinal Lengkap · 9 Bagian Spesifikasi Produksi
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-900 border border-stone-700 hover:border-amber-400/60 text-stone-200 text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <X className="w-4 h-4" />
            <span>Tutup Arsip</span>
          </button>
        </div>

        {/* Two-Column Reader: Chapter Sidebar + Editorial Content */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0">
          {/* Chapter List */}
          <aside className="md:w-72 shrink-0 border-b md:border-b-0 md:border-r border-stone-800 bg-[#111117] overflow-y-auto p-3 flex md:flex-col gap-1.5 custom-scrollbar">
            {GDD_SECTIONS.map((sec) => {
              const active = sec.id === activeId;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveId(sec.id)}
                  className={`text-left px-3.5 py-2.5 rounded-lg text-xs transition-colors shrink-0 md:shrink cursor-pointer ${
                    active
                      ? 'bg-amber-500/15 border border-amber-500/50 text-amber-200 font-semibold'
                      : 'border border-transparent text-stone-400 hover:text-stone-100 hover:bg-stone-900/80'
                  }`}
                >
                  <span className="font-mono-num text-amber-400/90 mr-2">{sec.number}.</span>
                  <span className="whitespace-nowrap md:whitespace-normal">{sec.title}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Reader Pane */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 custom-scrollbar">
            <div className="border-b border-stone-800 pb-4">
              <div className="text-xs font-mono-num text-amber-400 mb-1">
                Bagian {activeSection.number} dari 09
              </div>
              <h3 className="font-display text-2xl font-bold text-stone-100">
                {activeSection.title}
              </h3>
              <p className="text-sm text-stone-400 mt-1">{activeSection.subtitle}</p>
            </div>

            {activeSection.blocks.map((block, idx) => {
              if (block.type === 'paragraph') {
                return (
                  <section key={idx} className="space-y-2 max-w-3xl">
                    {block.heading && (
                      <h4 className="text-sm font-semibold text-amber-200">{block.heading}</h4>
                    )}
                    <p className="text-sm text-stone-300 leading-relaxed">{block.text}</p>
                  </section>
                );
              }
              if (block.type === 'list') {
                return (
                  <section key={idx} className="space-y-2.5 max-w-3xl">
                    <h4 className="text-sm font-semibold text-amber-200">{block.heading}</h4>
                    <ul className="space-y-2 text-sm text-stone-300">
                      {block.items.map((item, i) => (
                        <li
                          key={i}
                          className="p-3 rounded-lg bg-[#15151d] border border-stone-800/90 leading-relaxed"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              }
              return (
                <section key={idx} className="space-y-2.5">
                  <h4 className="text-sm font-semibold text-amber-200">{block.heading}</h4>
                  <div className="overflow-x-auto rounded-lg border border-stone-800">
                    <table className="w-full text-left text-xs md:text-sm border-collapse">
                      <thead>
                        <tr className="bg-[#171720] border-b border-stone-800 text-amber-200">
                          {block.headers.map((h, hi) => (
                            <th key={hi} className="px-4 py-3 font-semibold whitespace-nowrap">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-800/80 bg-[#121218]">
                        {block.rows.map((row, ri) => (
                          <tr key={ri} className="hover:bg-stone-900/50">
                            {row.map((cell, ci) => (
                              <td
                                key={ci}
                                className={`px-4 py-3 text-stone-300 leading-relaxed ${
                                  ci === 0 ? 'font-medium text-stone-100 whitespace-nowrap' : ''
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              );
            })}
          </main>
        </div>
      </div>
    </div>
  );
};
