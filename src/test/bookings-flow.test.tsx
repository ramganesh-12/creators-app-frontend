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
})
