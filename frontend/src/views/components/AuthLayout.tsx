import type { ComponentChildren } from 'preact';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ComponentChildren;
  footer?: ComponentChildren;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <main class="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex items-center justify-center px-4 py-12">
      <div class="w-full max-w-[400px]">
        <a
          href="/"
          class="inline-block text-[18px] font-bold tracking-tight text-[var(--ink)] mb-8"
        >
          CVKita
        </a>

        <h1 class="text-[28px] md:text-[32px] font-bold leading-[1.2] text-[var(--ink)]">
          {title}
        </h1>
        {subtitle && (
          <p class="mt-2 text-[16px] leading-[1.6] text-[var(--ink-secondary)]">
            {subtitle}
          </p>
        )}

        <div class="mt-8">{children}</div>

        {footer && (
          <div class="mt-8 pt-6 border-t border-[var(--border)] text-[14px] text-[var(--ink-secondary)]">
            {footer}
          </div>
        )}
      </div>
    </main>
  );
}
