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

describe('02-bookings: Calls & Availability Flow', () => {
  it('renders C1 calls landing, opens C23 details drawer, declines Priya via C36, and supports C32 Undo', async () => {
    const user = userEvent.setup()
    renderAt('/bookings/calls')

    expect(await screen.findByText('Priya Sharma')).toBeInTheDocument()
    expect(screen.getByText('Rohan Mehta')).toBeInTheDocument()

    // Open C23 View details drawer for Priya
    const viewDetailsButtons = screen.getAllByRole('button', { name: /view details/i })
    await user.click(viewDetailsButtons[0])
    expect(screen.getByText(/message from priya/i)).toBeInTheDocument()

    // Click Decline inside drawer -> opens C36 Decline modal
    const declineButtons = screen.getAllByRole('button', { name: /^decline$/i })
    await user.click(declineButtons[declineButtons.length - 1])
    expect(screen.getByText(/decline priya's request\?/i)).toBeInTheDocument()

    // Confirm decline -> Priya removed & C32 green refund toast shown
    await user.click(screen.getByRole('button', { name: /decline request/i }))
    expect(screen.getByText(/request declined · priya is refunded ₹1,500/i)).toBeInTheDocument()
    expect(screen.queryByText('Priya Sharma')).not.toBeInTheDocument()

    // Undo restores Priya
    await user.click(screen.getByRole('button', { name: /^undo$/i }))
    expect(await screen.findByText('Priya Sharma')).toBeInTheDocument()
  })

  it('opens C27 unavailable days modal with booked-call warnings and guards unsaved edits with C41/C42', async () => {
    const user = userEvent.setup()
    renderAt('/bookings/availability')

    const saveBtn = await screen.findByRole(
      'button',
      { name: /save availability/i },
      { timeout: 5000 },
    )
    expect(saveBtn).toBeDisabled()

    // Open C27 Add unavailable days modal
    await user.click(screen.getByRole('button', { name: /add unavailable days/i }))
    expect(await screen.findByText(/2 booked calls fall on these days/i)).toBeInTheDocument()
    expect(screen.getByText('Ananya Rao')).toBeInTheDocument()
    expect(screen.getByText('Mamaearth')).toBeInTheDocument()

    // Add unavailable days -> marks form dirty
    const modalAddButtons = screen.getAllByRole('button', { name: /add unavailable days/i })
    await user.click(modalAddButtons[modalAddButtons.length - 1])
    expect(saveBtn).toBeEnabled()

    // Re-opening modal must NOT pre-select already-blocked dates and disables submit until new dates are picked
    await user.click(screen.getByRole('button', { name: /add unavailable days/i }))
    expect(await screen.findByText(/select one or more available dates/i)).toBeInTheDocument()
    const reopenAddButtons = screen.getAllByRole('button', { name: /add unavailable days/i })
    expect(reopenAddButtons[reopenAddButtons.length - 1]).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /^cancel$/i }))

    // Switching to Pricing tab while dirty opens C42 modal
    await user.click(screen.getByRole('tab', { name: /^pricing$/i }))
    expect(screen.getByText('Save changes to availability?')).toBeInTheDocument()
    expect(
      screen.getByText(/save them before you switch to pricing, or they'll be lost\./i),
    ).toBeInTheDocument()

    // Stay on Availability closes modal
    await user.click(screen.getByRole('button', { name: /stay on availability/i }))

    // Clicking back to Bookings while dirty opens C41 modal
    await user.click(screen.getByRole('button', { name: /^bookings$/i }))
    expect(
      screen.getByText(/if you leave now, these changes won't be saved\./i),
    ).toBeInTheDocument()
  })

  it('prevents overlapping or backwards time slots when adding hours on the same day', async () => {
    const user = userEvent.setup()
    renderAt('/bookings/availability')

    // Monday initially has 10:00 AM – 1:00 PM and 3:00 – 6:00 PM
    await user.click(screen.getByRole('button', { name: /add hours to monday/i }))

    // Default free slot is 7:00 PM – 9:00 PM -> confirm adds it
    await user.click(screen.getByRole('button', { name: /confirm hours/i }))
    expect(screen.getByText('7:00 – 9:00 PM')).toBeInTheDocument()

    // Opening + again must NOT default to 7:00 PM (already in use)
    await user.click(screen.getByRole('button', { name: /add hours to monday/i }))
    const startBtn = screen.getByRole('button', { name: /start time/i })
    expect(startBtn).not.toHaveTextContent('7:00 PM')

    // Inside start time menu, occupied times (10:00 AM, 3:00 PM, 7:00 PM, 8:00 PM) are disabled
    await user.click(startBtn)
    expect(screen.getByRole('button', { name: /^10:00 am\s*in use$/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /^3:00 pm\s*in use$/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /^7:00 pm\s*in use$/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /^8:00 pm\s*in use$/i })).toBeDisabled()

    // Selecting 1:00 PM (gap between 1:00 PM and 3:00 PM) clamps end time to <= 3:00 PM
    await user.click(screen.getByRole('button', { name: /^1:00 pm$/i }))
    const endTrigger = screen.getByRole('combobox', { name: /end time/i })
    expect(endTrigger).toHaveTextContent('3:00 PM')
  })
})
