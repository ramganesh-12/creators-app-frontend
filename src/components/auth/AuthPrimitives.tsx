import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { AlertTriangle, ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export function AuthLogo() {
  return (
    <div
      aria-label="Creators.app logo"
      className="w-[54px] h-[54px] rounded-full figma-checker-circle mx-auto shrink-0"
    />
  )
}

export function AuthBackButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onClick}
      aria-label="Go back"
      className="w-7 h-7 -ml-1 rounded-md text-[#7A7687] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
    >
      <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={1.6} />
    </Button>
  )
}

export function EmailPill({ email, onEdit }: { email: string; onEdit: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 h-[40px] px-3.5 rounded-[8px] bg-[var(--surface-pill-warm)]">
      <span className="text-[13px] font-normal text-[var(--text-primary)] truncate">{email}</span>
      <Button
        type="button"
        variant="link"
        onClick={onEdit}
        className="h-auto p-0 text-[12.5px] font-bold text-[#17161C] hover:no-underline hover:opacity-70 shrink-0 cursor-pointer"
      >
        Edit
      </Button>
    </div>
  )
}

interface AuthPrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
}

export function AuthPrimaryButton({
  children,
  disabled,
  className = '',
  ...props
}: AuthPrimaryButtonProps) {
  return (
    <Button
      {...props}
      disabled={disabled}
      className={cn(
        'w-full h-[40px] rounded-[8px] text-[13.5px] leading-5 font-semibold shadow-none transition-colors',
        disabled
          ? 'bg-[var(--action-disabled-bg)] text-[var(--action-disabled-text)] opacity-100 cursor-not-allowed hover:bg-[var(--action-disabled-bg)]'
          : 'bg-[var(--action-primary)] text-[var(--action-primary-text)] hover:bg-[var(--action-primary-hover)] cursor-pointer',
        className,
      )}
    >
      {children}
    </Button>
  )
}

interface AuthTextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string
  rightSlot?: ReactNode
}

export function AuthTextInput({ error, rightSlot, className = '', ...props }: AuthTextInputProps) {
  return (
    <div>
      <div className="relative">
        <Input
          {...props}
          aria-invalid={Boolean(error)}
          className={cn(
            'w-full h-[42px] px-3.5 rounded-[8px] text-[13.5px] text-[var(--text-primary)] placeholder:text-[#7A7687] bg-[var(--surface-raised)] shadow-none transition-colors focus-visible:ring-0',
            error
              ? 'border-[var(--status-error-border)] focus-visible:border-[var(--status-error-border)]'
              : 'border-[var(--border-default)] focus-visible:border-[var(--border-focus)]',
            rightSlot && 'pr-11',
            className,
          )}
        />
        {rightSlot && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center">
            {rightSlot}
          </div>
        )}
      </div>
      {error && (
        <div className="mt-2.5 flex items-center gap-1.5 text-[12.5px] leading-[18px]">
          <AlertTriangle className="w-[14px] h-[14px] text-[#353241] shrink-0" strokeWidth={1.8} />
          <span className="text-[var(--status-error)]">{error}</span>
        </div>
      )}
    </div>
  )
}

interface AuthPasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  error?: string
}

export function AuthPasswordInput({ error, ...props }: AuthPasswordInputProps) {
  const [visible, setVisible] = useState(false)

  return (
    <AuthTextInput
      {...props}
      type={visible ? 'text' : 'password'}
      error={error}
      rightSlot={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="p-1 text-[#2B2836] hover:opacity-70 transition-opacity cursor-pointer"
        >
          {visible ? (
            <EyeOff className="w-[18px] h-[18px]" strokeWidth={1.7} />
          ) : (
            <Eye className="w-[18px] h-[18px]" strokeWidth={1.7} />
          )}
        </button>
      }
    />
  )
}

export function GoogleIcon() {
  return (
    <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  )
}

export function AppleIcon() {
  return (
    <svg
      className="w-[18px] h-[18px] shrink-0 fill-[#000000]"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  )
}
