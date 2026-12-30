import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, mocked } from 'storybook/test'

import { placeOrder } from '../../../../api/orders'
import { DeliveryDetails } from './DeliveryDetails'

const meta = {
  title: 'Pages/CheckoutPage/Components/DeliveryDetails',
  component: DeliveryDetails,
  args: {
    formData: { address: 'Somestreet 14', postcode: '1043DX', city: 'Amsterdam' },
    setFormData: fn(),
    onPrevious: fn(),
  },
} satisfies Meta<typeof DeliveryDetails>

export default meta
type Story = StoryObj<typeof meta>

export const Filled: Story = {}

export const PlacingOrder: Story = {
  beforeEach: () => {
    mocked(placeOrder).mockReturnValue(new Promise(() => {}))
  },
  play: async ({ canvas, userEvent }) => {
    const complete = canvas.getByRole('button', { name: 'Complete order' })
    await userEvent.click(complete)
    await expect(complete).toHaveAttribute('aria-busy', 'true')
    await expect(canvas.getByRole('button', { name: 'Previous' })).toBeDisabled()
  },
}
