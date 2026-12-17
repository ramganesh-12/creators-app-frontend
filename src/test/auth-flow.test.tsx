import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from '../App'

function renderAt(initialRoute: string) {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <App />
    </MemoryRouter>,
  )
}

describe('01-auth: Creator Registration & Login Flow', () => {
  it('validates invalid email on 3a and toggles to mobile number mode', async () => {
    const user = userEvent.setup()
    renderAt('/auth/start')

    const input = await screen.findByPlaceholderText('you@email.com')
    await user.type(input, 'aanya.kapoor')
    await user.click(screen.getByRole('button', { name: /continue with email/i }))

    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument()

    // Toggle to Mobile Number (ACC-001a)
    await user.click(screen.getByRole('button', { name: /use mobile number/i }))
    expect(screen.getByPlaceholderText('+91 00000 00000')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /send code/i })).toBeDisabled()
    expect(screen.queryByRole('button', { name: /sign in with google/i })).not.toBeInTheDocument()
  })

  it('routes existing email to 3b, shows incorrect password error, and supports password recovery', async () => {
    const user = userEvent.setup()
    renderAt('/auth/start')

    await user.type(await screen.findByPlaceholderText('you@email.com'), 'aanya@example.com')
    await user.click(screen.getByRole('button', { name: /continue with email/i }))

    expect(await screen.findByRole('heading', { name: /enter your password/i })).toBeInTheDocument()

    await user.type(screen.getByPlaceholderText('Enter your password'), 'wrong')
    await user.click(screen.getByRole('button', { name: /log in/i }))
    expect(screen.getByText('Incorrect password. Try again or reset it.')).toBeInTheDocument()

    // Navigate through 3b-recovery-1 -> 3b-recovery-2
    await user.click(screen.getByRole('link', { name: /forgot password\?/i }))
    expect(await screen.findByRole('heading', { name: /reset your password/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /send reset link/i }))
    expect(await screen.findByRole('heading', { name: /check your inbox/i })).toBeInTheDocument()
    expect(screen.getByText(/didn't get it\? resend link/i)).toBeInTheDocument()
  })

  it('validates weak password on 3c and verifies OTP error & success on 3e', async () => {
    const user = userEvent.setup()
    renderAt('/auth/start')

    await user.type(await screen.findByPlaceholderText('you@email.com'), 'new.creator@example.com')
    await user.click(screen.getByRole('button', { name: /continue with email/i }))

    expect(await screen.findByRole('heading', { name: /create a password/i })).toBeInTheDocument()

    const pwInput = screen.getByPlaceholderText('Create a password')
    await user.type(pwInput, 'weak123')
    expect(
      screen.getByText(
        'Password must be 8+ characters and include a letter, a number, and a symbol.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create account/i })).toBeDisabled()

    await user.clear(pwInput)
    await user.type(pwInput, 'Strong@123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    // 3e OTP screen
    expect(
      await screen.findByRole('heading', { name: /enter verification code/i }),
    ).toBeInTheDocument()

    const otpInput = screen.getByLabelText(/verification code/i)
    await user.type(otpInput, '482916')
    await user.click(screen.getByRole('button', { name: /^verify$/i }))
    expect(screen.getByText("That code didn't match. Try again.")).toBeInTheDocument()

    // Enter valid code -> 3f Profile Completion
    await user.type(otpInput, '{Backspace}7')
    await user.click(screen.getByRole('button', { name: /^verify$/i }))
    expect(
      await screen.findByRole('heading', { name: /complete your profile/i }),
    ).toBeInTheDocument()
  })

  it('persists chosen 3g website color and font while keeping dashboard in Figma charcoal theme', async () => {
    const user = userEvent.setup()
    renderAt('/auth/website-preview')

    await user.click(await screen.findByRole('button', { name: /select red color/i }))
    await user.click(screen.getByRole('button', { name: /urbanist/i }))
    await user.click(screen.getByRole('button', { name: /complete building the website/i }))

    expect(await screen.findByRole('heading', { name: /bookings/i })).toBeInTheDocument()
    const saved = JSON.parse(window.localStorage.getItem('creators_app_profile_v1') || '{}') as {
      websiteColor?: string
      websiteFont?: string
    }
    expect(saved.websiteColor).toBe('red')
    expect(saved.websiteFont).toBe('Urbanist')
    expect(document.documentElement.style.getPropertyValue('--brand-accent')).toBe('#17161C')
  })
})
