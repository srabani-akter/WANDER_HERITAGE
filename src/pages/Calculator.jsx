// =========================================================
// Cost Calculator (৳) — live update, validation, "Estimates only".
// Logic lives in utils/costCalc.js.
// =========================================================
import React, { useState } from 'react';
import { PageHeader } from '../components/ui/Bits.jsx';
import { CALC_DEFAULTS, CALC_FIELDS, validateCalc, calculateCost } from '../utils/costCalc.js';
import { formatTaka } from '../utils/format.js';

export function CalculatorTool() {
  const [values, setValues] = useState(CALC_DEFAULTS);
  const errors = validateCalc(values);
  const valid = Object.keys(errors).length === 0;
  const r = valid ? calculateCost(values) : null;

  const set = (k) => (e) => setValues({ ...values, [k]: e.target.value });

  const rows = r ? [
    ['Transport', r.parts.transport, 'as entered'],
    ['Hotel', r.parts.hotel, `${values.hotel || 0} × ${values.rooms} room(s) × ${r.nights} night(s)`],
    ['Guide', r.parts.guide, `${values.guideFee || 0} × ${values.days} day(s)`],
    ['Food', r.parts.food, `${values.food || 0} × ${values.visitors} visitor(s) × ${values.days} day(s)`],
    ['Other', r.parts.other, 'as entered'],
  ] : [];

  return (
    <div className="layout-detail">
      <form className="card card-pad" onSubmit={(e) => e.preventDefault()} noValidate aria-label="Trip cost inputs">
        <div className="form-grid">
          {CALC_FIELDS.map((f) => (
            <div className="field" key={f.key}>
              <label htmlFor={`calc-${f.key}`}>{f.label}</label>
              <input id={`calc-${f.key}`} className={`input ${errors[f.key] ? 'invalid' : ''}`} type="number" inputMode="numeric"
                min={f.min} max={f.max} step={f.integer ? 1 : 'any'} value={values[f.key]} onChange={set(f.key)}
                aria-invalid={!!errors[f.key]} aria-describedby={`calc-${f.key}-msg`} />
              <span id={`calc-${f.key}-msg`} className={errors[f.key] ? 'field-error' : 'field-hint'}>
                {errors[f.key] || f.hint || '\u00a0'}
              </span>
            </div>
          ))}
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => setValues(CALC_DEFAULTS)}>Reset</button>
      </form>

      <aside className="stack sticky-side" aria-live="polite">
        <div className="total-box">
          <div className="small" style={{ opacity: .85 }}>Estimated total</div>
          <div className="num">{r ? formatTaka(r.total) : '—'}</div>
          <div style={{ marginTop: 8 }}>{r ? <>{formatTaka(r.perPerson)} per person · {r.nights} night{r.nights === 1 ? '' : 's'}</> : 'Fix the highlighted fields to see your estimate.'}</div>
        </div>
        {r && (
          <div className="card card-pad">
            <h3>Breakdown</h3>
            <dl className="info-list">
              {rows.map(([label, amt, how]) => (
                <div key={label}>
                  <dt>{label}<br /><span className="small" style={{ color: 'var(--color-text-faint)' }}>{how}</span></dt>
                  <dd>{formatTaka(amt)}</dd>
                </div>
              ))}
            </dl>
            {r.total > 0 && (
              <div className="stack" style={{ marginTop: 12 }}>
                {rows.filter(([, a]) => a > 0).map(([label, amt]) => (
                  <div key={label}>
                    <div className="row between small"><span>{label}</span><span>{Math.round((amt / r.total) * 100)}%</span></div>
                    <div className="bar"><span style={{ width: `${(amt / r.total) * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="alert warning"><strong>Estimates only.</strong>&nbsp;Enter your own quotes — we don't supply prices. Actual costs vary by season and provider.</div>
      </aside>
    </div>
  );
}

export default function Calculator() {
  return (
    <>
      <PageHeader eyebrow="Plan" title="Cost Calculator">
        Add your own quotes in Taka (৳). Nights are days minus one. Everything updates as you type.
      </PageHeader>
      <div className="container"><CalculatorTool /></div>
    </>
  );
}
