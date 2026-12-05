export const CREATE_PASSWORD_COPY = {
  title: 'Create New Password',
  description: 'Enter a new password of your choice below.',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Write new password',
  confirmPasswordLabel: 'Confirm Password',
  confirmPasswordPlaceholder: 'Confirm new password',
  signUpHint: "Don't have an account yet?",
  signUpLink: 'Sign Up',
  back: 'Back',
  submit: 'Proceed',
  requirements: {
    title: 'Password must be:',
    rules: [
      { key: 'length', label: 'Minimum of 8 characters' },
      { key: 'special', label: 'Has Special Character' },
      { key: 'uppercase', label: 'Has Uppercase' },
      { key: 'lowercase', label: 'Has Lowercase' },
    ] as const,
  },
} as const
