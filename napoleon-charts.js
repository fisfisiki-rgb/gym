'use strict';

// Progress & mastery visualizations for Napolyon: İmparatorluk Yolu.
// Reads existing store.meta, store.run, and device-only tactics stats (napoleon.tactics.v1)
// without modifying napoleon.sim.v1's schema.
(() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TACTICS_KEY = 'napoleon.tactics.v1';
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const svgEl = (tag, attrs = {}, text) => {
    const n = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    if (text != null) n.textContent = text;
    return n;
  };

  let activeTab = 'daily';

  function readTactics() {
    try {
      const raw = JSON.parse(localStorage.getItem(TACTICS_KEY));
      if (raw && Array.isArray(raw.byStage) && raw.byStage.length === 3) return raw;
    } catch {}
    return { total: 0, correct: 0, byStage: [[0, 0], [0, 0], [0, 0]], recent: [] };
  }

  function backDate(base, offset) {
    const d = new Date(base + 'T12:00');
    d.setDate(d.getDate() - offset);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join('-');
  }

  function shortTr(dateStr) {
    return new Date(dateStr + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  }

  function renderDailyChart(body) {
    const today = typeof questDay === 'function' ? questDay() : new Date().toISOString().slice(0, 10);
    const days = Array.from({ length: 14 }, (_, i) => {
      const date = backDate(today, 13 - i);
      const rec = store.meta.days?.[date] || null;
      return { date, score: rec ? rec.score : null, best: rec ? rec.best : null };
    });
    const played = days.filter(d => d.score !== null);
    const wins = played.filter(d => d.score >= 7).length;
    const avg = played.length ? (played.reduce((s, d) => s + d.score, 0) / played.length).toFixed(1) : '—';

    const kpis = el('div', 'napChartKpis');
    for (const [lbl, val] of [
      ['14g Zafer', played.length ? wins + ' / ' + played.length : '0'],
      ['Ort. Puan', avg === '—' ? '—' : avg + ' / 12'],
      ['En İyi Nöbet', (store.meta.bestWatch || 0) + ' gün'],
      ['Kusursuz Gün', String(store.meta.perfectDays || 0)]
    ]) {
      const box = el('div', 'napKpi');
      box.append(el('small', '', lbl), el('b', '', val));
      kpis.append(box);
    }

    const W = 680, H = 186, padL = 34, padR = 14, padT = 16, padB = 28;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const xAt = i => padL + (i / 13) * plotW;
    const yAt = v => padT + plotH - (Math.max(0, Math.min(12, v)) / 12) * plotH;

    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'napSvg', role: 'img', 'aria-label': 'Günün Muharebesi son 14 gün puan grafiği' });
    for (const tv of [0, 4, 7, 10, 12]) {
      const y = yAt(tv);
      svg.append(svgEl('line', { x1: padL, y1: y, x2: W - padR, y2: y, class: tv === 7 ? 'napRefLine' : 'napGridLine' }));
      svg.append(svgEl('text', { x: padL - 7, y: y + 4, class: 'napAxis', 'text-anchor': 'end' }, String(tv)));
    }
    svg.append(svgEl('text', { x: W - padR, y: yAt(7) - 4, class: 'napRefTxt', 'text-anchor': 'end' }, 'Zafer eşiği · 7'));

    const barW = 24;
    const bestPts = [];
    days.forEach((d, i) => {
      const x = xAt(i);
      if (d.best !== null) bestPts.push([x, yAt(d.best)]);
      if (d.score !== null) {
        const y = yAt(d.score);
        const won = d.score >= 7;
        svg.append(svgEl('rect', {
          x: (x - barW / 2).toFixed(1), y: y.toFixed(1), width: barW, height: Math.max(3, padT + plotH - y).toFixed(1),
          rx: 5, fill: won ? '#2d8259' : '#c46148', opacity: '0.88', stroke: 'none'
        }));
        svg.append(svgEl('text', { x: x.toFixed(1), y: (y - 4).toFixed(1), class: 'napBarVal', 'text-anchor': 'middle' }, String(d.score)));
      } else {
        svg.append(svgEl('circle', { cx: x.toFixed(1), cy: (padT + plotH - 4).toFixed(1), r: 2.5, fill: '#d6ccb6', stroke: 'none' }));
      }
      if (i === 0 || i === 4 || i === 8 || i === 13) {
        svg.append(svgEl('text', { x: x.toFixed(1), y: H - 7, class: 'napAxis', 'text-anchor': i === 0 ? 'start' : i === 13 ? 'end' : 'middle' }, i === 13 ? 'Bugün' : shortTr(d.date)));
      }
    });
    if (bestPts.length >= 2) {
      const pathD = bestPts.map((p, idx) => (idx ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      svg.append(svgEl('path', { d: pathD, fill: 'none', stroke: '#84590b', 'stroke-width': '2', 'stroke-dasharray': '4 3' }));
    }
    for (const [bx, by] of bestPts) {
      svg.append(svgEl('circle', { cx: bx.toFixed(1), cy: by.toFixed(1), r: 3.2, fill: '#fff', stroke: '#84590b', 'stroke-width': '1.8' }));
    }

    const note = el('p', 'napChartNote', played.length
      ? 'Yeşil sütunlar zaferi (7+), kırmızı sütunlar yenilgiyi, kesikli altın çizgi o günün sissiz erişilebilir tavan puanını gösterir.'
      : 'Günün Muharebesi’ni oynadıkça son 14 günlük puan ve tavan karşılaştırman burada çizilir.');
    body.replaceChildren(kpis, svg, note);
  }

  function renderDrillChart(body) {
    const entries = Object.entries(Field.maps);
    const drills = store.meta.drills || {};
    let goldN = 0, goldH = 0;
    const rows = entries.map(([id, m]) => {
      const n = drills[id + '-normal'] || 0;
      const h = drills[id + '-hard'] || 0;
      if (Field.medal(n, false) === 'Altın') goldN++;
      if (Field.medal(h, true) === 'Altın') goldH++;
      return { id, name: m.name, n, h };
    });

    const kpis = el('div', 'napChartKpis');
    for (const [lbl, val] of [
      ['Subay Altın', goldN + ' / 7'],
      ['Mareşal Altın', goldH + ' / 7'],
      ['Toplam Zafer', String(store.meta.battlesWon || 0)],
      ['Avrupa Rekoru', String(Math.max(store.meta.europeBest || 0, store.meta.europeHard || 0) || '—')]
    ]) {
      const box = el('div', 'napKpi');
      box.append(el('small', '', lbl), el('b', '', val));
      kpis.append(box);
    }

    const W = 680, H = 192, padL = 34, padR = 14, padT = 18, padB = 30;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const groupW = plotW / rows.length;
    const yAt = v => padT + plotH - (Math.max(0, Math.min(12, v)) / 12) * plotH;

    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'napSvg', role: 'img', 'aria-label': 'Talim Meydanı 7 harita Subay ve Mareşal puan grafiği' });
    for (const tv of [0, 7, 10, 12]) {
      const y = yAt(tv);
      svg.append(svgEl('line', { x1: padL, y1: y, x2: W - padR, y2: y, class: tv === 7 ? 'napRefLine' : 'napGridLine' }));
      svg.append(svgEl('text', { x: padL - 7, y: y + 4, class: 'napAxis', 'text-anchor': 'end' }, String(tv)));
    }

    rows.forEach((r, i) => {
      const cx = padL + groupW * (i + 0.5);
      const bw = Math.min(22, groupW * 0.28);
      if (r.n > 0) {
        const y = yAt(r.n);
        svg.append(svgEl('rect', { x: (cx - bw - 2).toFixed(1), y: y.toFixed(1), width: bw, height: Math.max(3, padT + plotH - y).toFixed(1), rx: 4, fill: '#315e97', stroke: 'none' }));
        svg.append(svgEl('text', { x: (cx - bw / 2 - 2).toFixed(1), y: (y - 4).toFixed(1), class: 'napBarVal', 'text-anchor': 'middle' }, String(r.n)));
      }
      if (r.h > 0) {
        const y = yAt(r.h);
        svg.append(svgEl('rect', { x: (cx + 2).toFixed(1), y: y.toFixed(1), width: bw, height: Math.max(3, padT + plotH - y).toFixed(1), rx: 4, fill: '#c88b19', stroke: 'none' }));
        svg.append(svgEl('text', { x: (cx + bw / 2 + 2).toFixed(1), y: (y - 4).toFixed(1), class: 'napBarVal', 'text-anchor': 'middle' }, String(r.h)));
      }
      svg.append(svgEl('text', { x: cx.toFixed(1), y: H - 8, class: 'napAxis', 'text-anchor': 'middle' }, r.name));
    });

    const legend = el('div', 'napLegend');
    const l1 = el('span', '', '■ Subay'); l1.style.color = '#315e97';
    const l2 = el('span', '', '■ Mareşal'); l2.style.color = '#c88b19';
    legend.append(l1, l2);

    body.replaceChildren(kpis, svg, legend);
  }

  function renderTacticsChart(body) {
    const t = readTactics();
    const acc = t.total ? Math.round((t.correct * 100) / t.total) : 0;
    const labels = ['Birlik seçimi', 'Yedek kuvvet', 'Üç cephe dizilişi'];

    const kpis = el('div', 'napChartKpis');
    for (const [lbl, val] of [
      ['Genel İsabet', t.total ? '%' + acc : '—'],
      ['Çözülen Soru', String(t.total)],
      ['Tam Tur (3/3)', String((t.recent || []).filter(s => s === 3).length)],
      ['Son Turlar', (t.recent || []).length ? t.recent.slice(-5).map(s => s + '/3').join(' · ') : '—']
    ]) {
      const box = el('div', 'napKpi');
      box.append(el('small', '', lbl), el('b', '', val));
      kpis.append(box);
    }

    const bars = el('div', 'napTacBars');
    labels.forEach((lbl, idx) => {
      const [ok, n] = t.byStage[idx] || [0, 0];
      const pct = n ? Math.round((ok * 100) / n) : 0;
      const row = el('div', 'napTacRow');
      const head = el('div', 'napTacHead');
      head.append(el('strong', '', lbl), el('span', '', n ? ok + '/' + n + ' · %' + pct : 'Henüz soru yok'));
      const track = el('div', 'napTacTrack');
      const fill = el('div', 'napTacFill');
      fill.style.width = pct + '%';
      track.append(fill);
      row.append(head, track);
      bars.append(row);
    });

    const note = el('p', 'napChartNote', t.total
      ? 'Taktik masası, aktif geri çağırma ve anında geri bildirimle arazi (+2) ile birlik üstünlüğü (+3) hesaplarını refleks hâline getirir.'
      : 'Yukarıdaki Taktik Masası’ndan 3 soruluk turlar çözdükçe kategori bazlı isabet oranın burada görünür.');
    body.replaceChildren(kpis, bars, note);
  }

  function renderCommandCharts() {
    const host = $('commandCharts');
    if (!host || $('introScreen').hidden) return;
    const head = el('div', 'napChartHead');
    const titleWrap = el('div');
    titleWrap.append(el('h2', '', 'Komuta ve strateji gelişimi'), el('small', '', 'Günlük nöbet, talim ustalığı ve taktik isabeti'));
    const tabs = el('div', 'napSegTabs');
    tabs.setAttribute('role', 'tablist');
    for (const [id, lbl] of [['daily', 'Günün Muharebesi'], ['drill', 'Talim (7 Harita)'], ['tactics', 'Taktik Masası']]) {
      const b = el('button', '', lbl);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(activeTab === id));
      b.onclick = () => { activeTab = id; renderCommandCharts(); };
      tabs.append(b);
    }
    head.append(titleWrap, tabs);

    const body = el('div', 'napChartBody');
    if (activeTab === 'daily') renderDailyChart(body);
    else if (activeTab === 'drill') renderDrillChart(body);
    else renderTacticsChart(body);

    host.replaceChildren(head, body);
  }

  function renderArmyBreakpoints() {
    const host = $('armyBreakpoints');
    const r = store.run;
    if (!host || !r || $('gameScreen').hidden) return;
    const defs = [
      { key: 'inf', name: 'Piyade', step: 7 },
      { key: 'cav', name: 'Süvari', step: 3 },
      { key: 'art', name: 'Topçu', step: 3 }
    ];
    host.replaceChildren(...defs.map(({ key, name, step }) => {
      const have = r.units[key] || 0;
      const tier = Number(have >= step) + Number(have >= step * 2);
      const next = tier === 0 ? step : tier === 1 ? step * 2 : step * 2;
      const pct = tier === 2 ? 100 : Math.min(100, Math.round((have / next) * 100));
      const row = el('div', 'bpRow');
      const top = el('div', 'bpHead');
      top.append(
        el('span', '', name + (tier ? ' (+' + tier + ' saha gücü)' : have === 0 ? ' (−1 zayıf)' : '')),
        el('small', '', tier === 2 ? 'Azami (+2)' : have + ' / ' + next)
      );
      const bar = el('div', 'bpTrack');
      const fill = el('div', 'bpFill' + (tier === 2 ? ' max' : ''));
      fill.style.width = pct + '%';
      bar.append(fill);
      row.append(top, bar);
      return row;
    }));
  }

  function refreshAll() {
    renderCommandCharts();
    renderArmyBreakpoints();
  }

  window.addEventListener('napoleonrender', refreshAll);
  window.addEventListener('napoleontactics', renderCommandCharts);
  window.addEventListener('hashchange', refreshAll);
  refreshAll();
})();
