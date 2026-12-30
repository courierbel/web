import Link from 'next/link';
import type { ButtonHTMLAttributes, MouseEventHandler, ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type IconButtonSize = 'sm' | 'md' | 'lg';

const sizeClass: Record<IconButtonSize, string> = {
  sm: 'size-10 md:size-8',
  md: 'size-10 md:size-9',
  lg: 'size-11',
};

type IconButtonBase = {
  children: ReactNode;
  className?: string;
  size?: IconButtonSize;
  'aria-label': string;
};

type IconButtonAsButton = IconButtonBase &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children' | 'aria-label'> & {
    href?: undefined;
  };

type IconButtonAsLink = IconButtonBase & {
  href: string;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export type IconButtonProps = IconButtonAsButton | IconButtonAsLink;

export function IconButton({
  children,
  className,
  size = 'sm',
  ...props
}: IconButtonProps) {
  const classes = cn(
    'inline-flex shrink-0 items-center justify-center rounded-control border border-gray-200 bg-background text-gray-500 transition hover:bg-gray-50 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50',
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

  const buttonProps = props as IconButtonAsButton;
  return (
    <button type={buttonProps.type ?? 'button'} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
