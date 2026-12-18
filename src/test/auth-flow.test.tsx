import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'

function renderAt(initialRoute: string) {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <App />
    </MemoryRouter>,
  )
}

describe('01-auth: Creator Registration & Login Flow', () => {
  beforeEach(() => {
    window.localStorage.removeItem('creators_app_session_v1')
    window.localStorage.removeItem('creators_app_last_route_v1')
  })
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

    // Complete password reset via demo reset link -> sets new password and logs in with it
    await user.click(screen.getByRole('link', { name: /open reset link/i }))
    expect(await screen.findByRole('heading', { name: /set a new password/i })).toBeInTheDocument()
    await user.type(screen.getByPlaceholderText('Enter a new password'), 'NewPass@99')
    await user.click(screen.getByRole('button', { name: /save new password/i }))

    expect(await screen.findByRole('heading', { name: /enter your password/i })).toBeInTheDocument()
    expect(
      screen.getByText(/password updated\. log in with your new password\./i),
    ).toBeInTheDocument()

    // Old password is now rejected; new password logs in
    const pwRetry = screen.getByPlaceholderText('Enter your password')
    await user.type(pwRetry, 'ValidPass@1')
    await user.click(screen.getByRole('button', { name: /log in/i }))
    expect(screen.getByText('Incorrect password. Try again or reset it.')).toBeInTheDocument()

    await user.clear(pwRetry)
    await user.type(pwRetry, 'NewPass@99')
    await user.click(screen.getByRole('button', { name: /log in/i }))
    expect(await screen.findByRole('heading', { name: /bookings/i })).toBeInTheDocument()
  })

  it('covers 3f Figma error states: missing photo, invalid/oversized file, upload failed modal, and username taken', async () => {
    const user = userEvent.setup({ applyAccept: false })
    renderAt('/auth/profile')

    await user.type(await screen.findByPlaceholderText('First name'), 'Aanya')
    await user.type(screen.getByPlaceholderText('Last name'), 'Kapoor')
    await user.type(screen.getByPlaceholderText('Choose a username'), 'taken')

    // Missing profile photo warning
    await user.click(screen.getByRole('button', { name: /^continue$/i }))
    expect(screen.getByText('A profile photo is required')).toBeInTheDocument()

    // Invalid file type upload error
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement
    const badFile = new File(['bad'], 'resume.pdf', { type: 'application/pdf' })
    await user.upload(fileInput, badFile)
    expect(
      screen.getByText('Unsupported file type. Please use a PNG or JPG under 5MB.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^continue$/i })).toBeDisabled()

    // Upload failed modal triggered by filename containing "fail"
    const failFile = new File(['img'], 'fail-avatar.png', { type: 'image/png' })
    await user.upload(fileInput, failFile)
    expect(await screen.findByRole('heading', { name: /upload failed/i })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^cancel$/i }))

    // Valid PNG -> Crop modal -> Save photo -> Username taken error + suggestion chip
    const validFile = new File(['img'], 'avatar.png', { type: 'image/png' })
    await user.upload(fileInput, validFile)
    expect(await screen.findByRole('heading', { name: /crop your photo/i })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /save photo/i }))

    await user.click(screen.getByRole('button', { name: /^continue$/i }))
    expect(screen.getByText('This username is already taken.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'aanya.kapoor' }))
    await user.click(screen.getByRole('button', { name: /^continue$/i }))
    expect(
      await screen.findByRole('button', { name: /complete building the website/i }),
    ).toBeInTheDocument()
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
        'Password must be 8+ characters and include an uppercase letter, a lowercase letter, a number, and a symbol.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create account/i })).toBeDisabled()

    await user.clear(pwInput)
    await user.type(pwInput, 'Strong@123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    // 3e OTP screen (auto-focused on entry)
    expect(
      await screen.findByRole('heading', { name: /enter verification code/i }),
    ).toBeInTheDocument()

    const otpInput = screen.getByLabelText(/verification code/i)
    expect(otpInput).toHaveFocus()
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

  it('resumes exact onboarding step after midway reload at OTP or profile, and supports logout + switching accounts', async () => {
    window.localStorage.removeItem('creators_app_accounts_v1')
    window.localStorage.removeItem('creators_app_usernames_v1')
    const user = userEvent.setup()

    // 1. New signup stops midway at OTP (and window focus / alt-tab must NOT wipe the email pill)
    const first = renderAt('/auth/start')
    await user.type(await screen.findByPlaceholderText('you@email.com'), 'qwerty@asus.com')
    await user.click(screen.getByRole('button', { name: /continue with email/i }))
    expect(await screen.findByRole('heading', { name: /create a password/i })).toBeInTheDocument()
    window.dispatchEvent(new Event('focus'))
    expect(screen.getByText('qwerty@asus.com')).toBeInTheDocument()

    await user.type(screen.getByPlaceholderText('Create a password'), 'Strong@123')
    await user.click(screen.getByRole('button', { name: /create account/i }))
    expect(
      await screen.findByRole('heading', { name: /enter verification code/i }),
    ).toBeInTheDocument()
    first.unmount()

    // 2. Simulate reload: returning with same credentials resumes at OTP
    const second = renderAt('/auth/start')
    await user.type(await screen.findByPlaceholderText('you@email.com'), 'qwerty@asus.com')
    await user.click(screen.getByRole('button', { name: /continue with email/i }))
    expect(await screen.findByRole('heading', { name: /enter your password/i })).toBeInTheDocument()

    const pwInput = screen.getByPlaceholderText('Enter your password')
    await user.type(pwInput, 'OtherPass@1')
    await user.click(screen.getByRole('button', { name: /log in/i }))
    expect(screen.getByText('Incorrect password. Try again or reset it.')).toBeInTheDocument()

    await user.clear(pwInput)
    await user.type(pwInput, 'Strong@123')
    await user.click(screen.getByRole('button', { name: /log in/i }))
    expect(
      await screen.findByRole('heading', { name: /enter verification code/i }),
    ).toBeInTheDocument()

    // 3. Complete OTP -> reaches Profile, then simulate reload midway at Profile
    await user.type(screen.getByLabelText(/verification code/i), '482917')
    await user.click(screen.getByRole('button', { name: /^verify$/i }))
    expect(
      await screen.findByRole('heading', { name: /complete your profile/i }),
    ).toBeInTheDocument()
    second.unmount()

    // 4. Returning with same credentials resumes directly at Complete your profile
    const third = renderAt('/auth/start')
    await user.type(await screen.findByPlaceholderText('you@email.com'), 'qwerty@asus.com')
    await user.click(screen.getByRole('button', { name: /continue with email/i }))
    await user.type(await screen.findByPlaceholderText('Enter your password'), 'Strong@123')
    await user.click(screen.getByRole('button', { name: /log in/i }))
    expect(
      await screen.findByRole('heading', { name: /complete your profile/i }),
    ).toBeInTheDocument()
    third.unmount()

    // 5. While logged in on /bookings/calls, visiting / redirects back to /bookings/calls (landing is logged-out only)
    const fourth = renderAt('/auth/start')
    await user.type(await screen.findByPlaceholderText('you@email.com'), 'aanya@example.com')
    await user.click(screen.getByRole('button', { name: /continue with email/i }))
    await user.type(await screen.findByPlaceholderText('Enter your password'), 'ValidPass@1')
    await user.click(screen.getByRole('button', { name: /log in/i }))
    expect(await screen.findByRole('heading', { name: /bookings/i })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /^bookings$/i }))
    expect(await screen.findByText('Priya Sharma')).toBeInTheDocument()

    // Clicking Creators.app (/) without logging out redirects straight back to /bookings/calls
    await user.click(screen.getByRole('link', { name: /^creators\.app$/i }))
    expect(await screen.findByText('Priya Sharma')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /sign in/i })).not.toBeInTheDocument()
    fourth.unmount()

    // Simulating a second tab opening / while logged in -> redirects directly to last route (/bookings/calls)
    const fifth = renderAt('/')
    expect(await screen.findByText('Priya Sharma')).toBeInTheDocument()

    // 6. Logout from dashboard allows landing page (/) where user can sign in with a different new account
    await user.click(await screen.findByRole('button', { name: /account menu/i }))
    await user.click(await screen.findByRole('button', { name: /log out/i }))
    await user.click(await screen.findByRole('link', { name: /sign in/i }))
    await user.type(await screen.findByPlaceholderText('you@email.com'), 'brandnew@asus.com')
    await user.click(screen.getByRole('button', { name: /continue with email/i }))
    expect(await screen.findByRole('heading', { name: /create a password/i })).toBeInTheDocument()
    fifth.unmount()
  })

  it('syncs cross-tab login (landing -> last route) and cross-tab logout (dashboard -> landing) on storage/focus', async () => {
    // Tab on landing page while another tab logs in and visits /bookings/calls
    const tabOnLanding = renderAt('/')
    expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument()

    window.localStorage.setItem(
      'creators_app_session_v1',
      JSON.stringify({ identifier: 'aanya@example.com', isAuthenticated: true }),
    )
    window.localStorage.setItem('creators_app_last_route_v1', '/bookings/calls')
    window.dispatchEvent(new StorageEvent('storage', { key: 'creators_app_session_v1' }))

    // Automatically redirects from landing to /bookings/calls
    expect(await screen.findByText('Priya Sharma')).toBeInTheDocument()

    // Now another tab logs out -> clears session in localStorage and fires storage event
    window.localStorage.removeItem('creators_app_session_v1')
    window.localStorage.removeItem('creators_app_last_route_v1')
    window.dispatchEvent(new StorageEvent('storage', { key: 'creators_app_session_v1' }))

    // Automatically logs out this tab and redirects back to landing page (/)
    expect(await screen.findByRole('link', { name: /sign in/i })).toBeInTheDocument()
    tabOnLanding.unmount()

    // Social login persists session immediately so returning focus stays signed in (never kicks back to /)
    const user = userEvent.setup()
    const socialTab = renderAt('/auth/start')
    await user.click(await screen.findByRole('button', { name: /sign in with google/i }))
    expect(await screen.findByRole('heading', { name: /bookings/i })).toBeInTheDocument()
    window.dispatchEvent(new Event('focus'))
    expect(screen.getByRole('heading', { name: /bookings/i })).toBeInTheDocument()
    expect(window.localStorage.getItem('creators_app_session_v1')).toContain('aanya@example.com')
    socialTab.unmount()
  })
})
