"use client";
import type { ReactNode, SelectHTMLAttributes, ButtonHTMLAttributes } from "react";

export function cx(...c: (string | false | undefined | null)[]) {
  return c.filter(Boolean).join(" ");
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("eyebrow", className)}>{children}</div>;
}

export function PageHeader({
  index,
  title,
  lede,
  right,
}: {
  index: string;
  title: string;
  lede?: string;
  right?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-[var(--hairline)] pb-6">
      <div className="max-w-2xl">
        <Eyebrow>§{index} — the instrument</Eyebrow>
        <h1 className="display mt-2 text-[clamp(2rem,4.4vw,3.25rem)]">{title}</h1>
        {lede ? <p className="mt-3 text-[var(--ink-soft)] max-w-xl">{lede}</p> : null}
      </div>
      {right ? <div className="flex items-center gap-2">{right}</div> : null}
    </header>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline" | "quiet";
  size?: "sm" | "md";
  icon?: ReactNode;
};

export function Button({ variant = "outline", size = "md", icon, className, children, ...rest }: BtnProps) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-[6px] font-medium disabled:opacity-45 disabled:cursor-not-allowed select-none";
  const sizes = size === "sm" ? "px-2.5 py-1 text-[12.5px]" : "px-3.5 py-1.5 text-[13.5px]";
  const variants = {
    primary:
      "bg-[var(--terracotta)] text-white border border-[var(--terracotta)] hover:bg-[var(--terracotta-ink)]",
    outline:
      "border border-[var(--hairline)] bg-[var(--parchment-raised)] text-[var(--ink)] hover:border-[var(--terracotta)] hover:text-[var(--terracotta-ink)]",
    ghost: "text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--cream)]",
    quiet:
      "border border-transparent bg-[var(--cream)] text-[var(--ink-soft)] hover:bg-[var(--cream-deep)] hover:text-[var(--ink)]",
  }[variant];
  return (
    <button data-motion className={cx(base, sizes, variants, className)} {...rest}>
      {icon}
      {children}
    </button>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mono-label block text-[var(--ink-faint)]">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint ? <span className="mt-1 block text-[11.5px] text-[var(--ink-faint)]">{hint}</span> : null}
    </label>
  );
}

export function Select({ className, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      data-motion
      className={cx(
        "ctl w-full appearance-none px-2.5 py-1.5 text-[13.5px] hover:border-[var(--terracotta)] cursor-pointer",
        className,
      )}
      {...rest}
    />
  );
}

export function SelectWithOther({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { id: string; label: string }[];
  placeholder?: string;
}) {
  const knownIds = new Set(options.map((o) => o.id));
  const isCustom = !knownIds.has(value);
  return (
    <div className="space-y-1.5">
      <select
        value={isCustom ? "__other__" : value}
        onChange={(e) => {
          if (e.target.value !== "__other__") onChange(e.target.value);
        }}
        className="ctl w-full appearance-none px-2.5 py-1.5 text-[13.5px] hover:border-[var(--terracotta)] cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>{o.label}</option>
        ))}
        <option value="__other__">Other…</option>
      </select>
      {isCustom && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? "Type a custom value…"}
          className="ctl w-full px-2.5 py-1.5 text-[13.5px] outline-none"
          autoFocus
        />
      )}
    </div>
  );
}

export function Pill({
  active,
  children,
  onClick,
  title,
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
  title?: string;
}) {
  return (
    <button
      data-motion
      title={title}
      onClick={onClick}
      className={cx(
        "rounded-full border px-3 py-1 text-[12.5px] whitespace-nowrap",
        active
          ? "border-[var(--terracotta)] bg-[var(--terracotta-soft)] text-[var(--terracotta-ink)]"
          : "border-[var(--hairline)] text-[var(--ink-mute)] hover:text-[var(--ink)] hover:border-[var(--ink-faint)]",
      )}
    >
      {children}
    </button>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      data-motion
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 py-2 text-left"
    >
      <span>
        <span className="block text-[13.5px]">{label}</span>
        {hint ? <span className="block text-[11.5px] text-[var(--ink-faint)]">{hint}</span> : null}
      </span>
      <span
        className={cx(
          "relative h-[18px] w-[32px] shrink-0 rounded-full border",
          checked ? "border-[var(--terracotta)] bg-[var(--terracotta)]" : "border-[var(--hairline)] bg-[var(--cream-deep)]",
        )}
      >
        <span
          data-motion
          className={cx(
            "absolute top-[2px] h-[12px] w-[12px] rounded-full bg-[var(--parchment-raised)]",
            checked ? "left-[16px]" : "left-[2px]",
          )}
        />
      </span>
    </button>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="py-2">
      <div className="flex items-baseline justify-between">
        <span className="text-[13.5px]">{label}</span>
        <span className="font-mono text-[11px] text-[var(--ink-faint)]">
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 w-full accent-[var(--terracotta)]"
      />
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("card p-5", className)}>{children}</div>;
}

export function Stat({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div>
      <div className="mono-label text-[var(--ink-faint)]">{label}</div>
      <div className="display mt-1 text-[1.7rem] leading-none">{value}</div>
      {note ? <div className="mt-1 text-[11.5px] text-[var(--ink-faint)]">{note}</div> : null}
    </div>
  );
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 p-12 text-center">
      <div className="display text-[1.5rem]">{title}</div>
      <p className="max-w-md text-[13.5px] text-[var(--ink-mute)]">{body}</p>
      {action}
    </div>
  );
}
