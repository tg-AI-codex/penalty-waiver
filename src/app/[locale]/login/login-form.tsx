'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { Field } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { loginAction } from '@/lib/auth-actions';

export function LoginForm() {
  const t = useTranslations('auth');
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await loginAction({
        email: String(formData.get('email') ?? ''),
        password: String(formData.get('password') ?? ''),
      });
      if (!result.ok) {
        setError(result.error ?? 'Sign-in failed');
        return;
      }
      router.push('/dashboard');
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-7">
      <Field
        type="email"
        name="email"
        label={t('email')}
        autoComplete="email"
        required
      />
      <Field
        type="password"
        name="password"
        label={t('password')}
        autoComplete="current-password"
        required
      />
      {error && (
        <p className="border-l-2 border-danger bg-danger/5 px-3 py-2 text-xs text-danger">
          {error}
        </p>
      )}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        disabled={pending}
      >
        {pending ? '…' : t('loginSubmit')}
        <span aria-hidden>→</span>
      </Button>
    </form>
  );
}
