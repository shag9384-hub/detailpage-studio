import React from 'react';

export function Btn({ variant = '', size = '', className = '', as = 'button', ...rest }) {
  const Tag = as;
  const cls = ['btn', variant === 'primary' ? 'btn-primary' : '', variant === 'dark' ? 'btn-dark' : '', size === 'sm' ? 'btn-sm' : '', className]
    .filter(Boolean)
    .join(' ');
  return <Tag className={cls} {...rest} />;
}

export function Chip({ on, children, ...rest }) {
  return (
    <button type="button" className={`chip ${on ? 'chip-on' : ''}`} {...rest}>
      {children}
    </button>
  );
}

export function Label({ children, help }) {
  return (
    <div className="mb-1.5">
      <span className="field-label mb-0">{children}</span>
      {help ? <p className="help mt-0.5">{help}</p> : null}
    </div>
  );
}

export function TextInput({ className = '', ...p }) {
  return <input className={`input ${className}`} {...p} />;
}

export function TextArea({ className = '', rows = 3, ...p }) {
  return <textarea rows={rows} className={`textarea ${className}`} {...p} />;
}

export function Select({ options, className = '', ...p }) {
  return (
    <select className={`input ${className}`} {...p}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[13px] font-medium text-ink">
      <span
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${checked ? 'bg-brand' : 'bg-[#d3d8de]'}`}
        role="switch"
        aria-checked={checked}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${checked ? 'translate-x-[18px]' : 'translate-x-[2px]'}`} />
      </span>
      {label}
    </label>
  );
}

export function IconBtn({ title, children, danger, ...rest }) {
  return (
    <button
      type="button"
      title={title}
      className={`grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-[13px] transition hover:bg-[#f2f4f6] disabled:opacity-30 ${
        danger ? 'text-[#c0392b]' : 'text-sub'
      }`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Spinner({ className = 'h-4 w-4' }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Note({ children, tone = 'gray' }) {
  const tones = {
    gray: 'bg-[#f4f6f8] text-sub',
    green: 'bg-[#eef6f1] text-[#2f6b57]',
    red: 'bg-[#fdf0ee] text-[#b3392a]',
    amber: 'bg-[#fff7e6] text-[#8a6100]',
  };
  return <div className={`rounded-xl px-3 py-2 text-[12.5px] leading-relaxed ${tones[tone]}`}>{children}</div>;
}
