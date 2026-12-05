import type { FormEvent } from 'react'
import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import backIcon from '../../assets/arrow-down.svg'
import { RESET_PASSWORD_COPY } from '../../constants/reset-password'

function ResetPasswordForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [submitted, setSubmitted] = useState(false)
  const navigate = useNavigate()

  const handleChange = (value: string) => {
    setEmail(value)
    setError(undefined)
    setSubmitted(false)
  }

  const validate = (): string | undefined => {
    if (!email.trim()) return 'Enter your email address.'
    if (!email.includes('@')) return 'Enter a valid email address.'
    return undefined
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextError = validate()
    setError(nextError)

    if (nextError) {
      setSubmitted(false)
      return
    }

    setSubmitted(true)
    void navigate({ to: '/otp' })
  }

  return (
    <form className="auth-form overflow-auto" onSubmit={handleSubmit} noValidate>
      <div className="mb-8">
        <Link
          className="auth-back-link focus:outline-none focus-visible:ring-4 focus-visible:ring-qm-brand/20"
          to="/login"
        >
          <img className="auth-back-link__icon" src={backIcon} alt="" aria-hidden="true" />
          {RESET_PASSWORD_COPY.back}
        </Link>
      </div>

      <header className="mb-12">
        <h1 className="text-[30px] font-bold leading-[1.15] tracking-[-0.03em] text-qm-ink sm:text-[34px]">
          {RESET_PASSWORD_COPY.title}
        </h1>
        <p className="mt-4 text-base leading-6 text-qm-muted sm:text-lg">{RESET_PASSWORD_COPY.description}</p>
      </header>

      <div>
        <label className="mb-3 block text-base font-medium text-qm-ink" htmlFor="reset-email">
          {RESET_PASSWORD_COPY.emailLabel}
        </label>
        <div className="auth-field rounded-full bg-qm-field px-5 py-4 sm:px-6">
          <input
            className="w-full bg-transparent text-base text-qm-ink placeholder:text-qm-muted focus:outline-none"
            id="reset-email"
            name="email"
            type="email"
            placeholder={RESET_PASSWORD_COPY.emailPlaceholder}
            autoComplete="email"
            value={email}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'reset-email-error' : undefined}
            onChange={(event) => handleChange(event.target.value)}
          />
        </div>
        {error ? (
          <p className="mt-2 px-5 text-sm text-red-700" id="reset-email-error">
            {error}
          </p>
        ) : null}
      </div>

      <button
        className="auth-submit mt-10 w-full cursor-pointer rounded-full bg-qm-brand px-6 py-5 text-base font-medium text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-qm-brand/25"
        type="submit"
      >
        {RESET_PASSWORD_COPY.submit}
      </button>

      <p className="sr-only" aria-live="polite">
        {submitted ? 'Email submitted. Check your inbox for the OTP.' : ''}
      </p>
    </form>
  )
}

export default ResetPasswordForm
