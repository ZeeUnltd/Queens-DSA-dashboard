export const OTP_COPY = {
  title: 'Authentication',
  description: 'Please enter the OTP we just sent to your email.',
  otpLabel: 'One-Time Password',
  otpPlaceholder: '000000',
  resend: 'Resend OTP',
  resendHint: "Didn't get the code?",
  resendCountdown: (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`,
  back: 'Back',
  submit: 'Proceed',
} as const
