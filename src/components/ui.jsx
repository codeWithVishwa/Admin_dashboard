import React from 'react';

export function Button({ className = '', variant = 'primary', ...props }) {
  const base = 'inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed';
  const styles =
    variant === 'ghost'
      ? 'bg-transparent hover:bg-slate-100 text-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
      : variant === 'danger'
        ? 'bg-red-600 hover:bg-red-700 text-white'
        : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white';

  return <button className={`${base} ${styles} ${className}`} {...props} />;
}

export function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-slate-600 ${className}`}
      {...props}
    />
  );
}

export function Card({ className = '', ...props }) {
  return <div className={`rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${className}`} {...props} />;
}

export function CardHeader({ className = '', ...props }) {
  return <div className={`border-b border-slate-200 px-4 py-3 dark:border-slate-800 ${className}`} {...props} />;
}

export function CardBody({ className = '', ...props }) {
  return <div className={`px-4 py-3 ${className}`} {...props} />;
}

export function PageTitle({ children }) {
  return <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{children}</h1>;
}

export function ErrorBox({ message }) {
  if (!message) return null;
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
      {message}
    </div>
  );
}
