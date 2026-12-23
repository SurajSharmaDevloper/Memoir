export function createPhoneAuthPanel(doc, { mode }) {
  const isRegistration = mode === 'register'
  const panel = doc.createElement('section')
  panel.className = 'mt-gutter-md border-t border-outline-subtle pt-gutter-md flex flex-col gap-gutter-sm'
  panel.setAttribute('aria-label', isRegistration ? 'Create account with mobile number' : 'Sign in with mobile number')

  const heading = doc.createElement('h2')
  heading.className = 'font-body text-label-lg text-on-surface'
  heading.textContent = isRegistration ? 'Create account with mobile number' : 'Continue with mobile number'
  panel.append(heading)

  const description = doc.createElement('p')
  description.className = 'font-body text-body-sm text-on-surface-variant'
  description.textContent = isRegistration
    ? 'Firebase uses your number for sign-in and abuse prevention. We’ll send a one-time code by SMS; carrier rates may apply.'
    : 'A number without an existing phone account will create one. Firebase uses your number for sign-in and abuse prevention; carrier rates may apply.'
  panel.append(description)

  if (isRegistration) {
    const nameField = createField(doc, 'Full name', 'text', 'Your full name', 'phone-signup-name')
    nameField.input.autocomplete = 'name'
    panel.append(nameField.wrapper)
  }

  const phoneField = createField(doc, 'Mobile number with country code', 'tel', '+91 98765 43210', 'phone-auth-number')
  phoneField.input.autocomplete = 'tel'
  phoneField.input.inputMode = 'tel'
  panel.append(phoneField.wrapper)

  const captcha = doc.createElement('div')
  captcha.id = 'phone-auth-recaptcha'
  captcha.className = 'my-gutter-xs'
  panel.append(captcha)

  const sendButton = doc.createElement('button')
  sendButton.type = 'button'
  sendButton.className = 'w-full inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary font-body text-label-lg px-gutter-lg py-gutter-sm rounded'
  sendButton.textContent = 'Send verification code'
  panel.append(sendButton)

  const codeField = createField(doc, '6-digit verification code', 'text', 'Enter the code from SMS', 'phone-auth-code')
  codeField.input.inputMode = 'numeric'
  codeField.input.autocomplete = 'one-time-code'
  codeField.input.maxLength = 6
  codeField.input.pattern = '[0-9]{6}'
  codeField.wrapper.hidden = true
  panel.append(codeField.wrapper)

  const verifyButton = doc.createElement('button')
  verifyButton.type = 'button'
  verifyButton.className = sendButton.className
  verifyButton.textContent = 'Verify and continue'
  verifyButton.hidden = true
  panel.append(verifyButton)

  const feedback = doc.createElement('p')
  feedback.className = 'font-body text-body-sm text-on-surface-variant'
  feedback.setAttribute('role', 'status')
  feedback.setAttribute('aria-live', 'polite')
  panel.append(feedback)

  return { panel, captcha, phoneInput: phoneField.input, nameInput: panel.querySelector('#phone-signup-name'), codeInput: codeField.input, sendButton, verifyButton, feedback, codeWrapper: codeField.wrapper }
}

export function createForgotPasswordPanel(doc) {
  const panel = doc.createElement('section')
  panel.className = 'mt-gutter-md border-t border-outline-subtle pt-gutter-md flex flex-col gap-gutter-sm'
  panel.setAttribute('aria-label', 'Reset password by email')

  const heading = doc.createElement('h2')
  heading.className = 'font-body text-label-lg text-on-surface'
  heading.textContent = 'Reset password'

  const description = doc.createElement('p')
  description.className = 'font-body text-body-sm text-on-surface-variant'
  description.textContent = 'Enter your account email and Firebase will send a reset link.'

  const field = createField(doc, 'Email address', 'email', 'you@example.com', 'memoir-reset-email')
  field.input.autocomplete = 'email'

  const submit = doc.createElement('button')
  submit.type = 'submit'
  submit.className = 'w-full inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary font-body text-label-lg px-gutter-lg py-gutter-sm rounded'
  submit.textContent = 'Send reset link'

  const feedback = doc.createElement('p')
  feedback.className = 'font-body text-body-sm text-on-surface-variant'
  feedback.setAttribute('role', 'status')
  feedback.setAttribute('aria-live', 'polite')

  const form = doc.createElement('form')
  form.className = 'flex flex-col gap-gutter-sm'
  form.append(field.wrapper, submit, feedback)
  panel.append(heading, description, form)
  return { panel, form, emailInput: field.input, feedback }
}

function createField(doc, labelText, type, placeholder, id) {
  const wrapper = doc.createElement('label')
  wrapper.className = 'flex flex-col gap-1'

  const label = doc.createElement('span')
  label.className = 'font-body text-label-sm text-on-surface'
  label.textContent = labelText

  const input = doc.createElement('input')
  input.id = id
  input.type = type
  input.placeholder = placeholder
  input.required = true
  input.className = 'w-full bg-surface border border-outline-subtle rounded px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none'

  wrapper.append(label, input)
  return { wrapper, input }
}
