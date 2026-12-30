import Link from 'next/link';
import type { ButtonHTMLAttributes, MouseEventHandler, ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'tint';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variantClass: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-white hover:bg-midnight disabled:opacity-50 shadow-card',
  secondary:
    'border border-gray-200 bg-background text-gray-700 hover:bg-gray-50 disabled:opacity-50',
  danger:
    'border border-error/30 bg-background text-error hover:bg-error-tint disabled:opacity-50',
  ghost: 'bg-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900 disabled:opacity-50',
  tint: 'border border-primary/10 bg-primary-tint text-primary hover:bg-primary-tint/80 disabled:opacity-50',
};

const sizeClass: Record<ButtonSize, string> = {
  sm: 'h-control md:h-control-sm px-3 text-xs rounded-control',
  md: 'h-control px-4 text-sm rounded-control',
  lg: 'h-cta w-full px-4 text-base font-bold tracking-wide uppercase rounded-card',
};

type ButtonBaseProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
};

type ButtonAsButton = ButtonBaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
    href?: undefined;
  };

type ButtonAsLink = ButtonBaseProps & {
  href: string;
  disabled?: boolean;
  type?: never;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed',
    variantClass[variant],
    sizeClass[size],
    className,
  );

  if ('href' in props && props.href) {
    const { href, disabled, onClick, ...rest } = props;
    if (disabled) {
      return (
        <span className={cn(classes, 'pointer-events-none opacity-50')} {...rest}>
          {children}
        </span>
      );
    }
    return (
      <Link className={classes} href={href} onClick={onClick} {...rest}>
        {children}
      </Link>
    );
  }

  const buttonProps = props as ButtonAsButton;
  return (
    <button type={buttonProps.type ?? 'button'} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
