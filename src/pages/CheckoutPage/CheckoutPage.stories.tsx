import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, mocked } from 'storybook/test'

import { placeOrder } from '../../api/orders'
import { CheckoutPage } from './CheckoutPage'

const meta = {
  title: 'Pages/CheckoutPage',
  component: CheckoutPage,
  parameters: {
    layout: 'fullscreen',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/file/3Q1HTCalD0lJnNvcMoEw1x/Mealdrop?type=design&node-id=426-3291&mode=design&t=PGeoMU7t8HOFToQL-4',
    },
  },
} satisfies Meta<typeof CheckoutPage>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const WithItems: Story = {
  parameters: {
    store: {
      initialState: {
        cart: {
          visible: false,
          items: [
            {
              id: 2,
              name: 'Fries',
              description: 'Fried french fries',
              price: 2.5,
              quantity: 2,
            },
            {
              id: 1,
              name: 'Cheeseburger',
              description: 'Nice grilled burger with cheese',
              price: 8.5,
              quantity: 1,
            },
          ],
        },
      },
    },
  },
}

/** The whole checkout filled in, up to "Complete order". */
const completeCheckout: Story['play'] = async ({ canvas, userEvent }) => {
  await userEvent.type(canvas.getByLabelText('First name'), 'Jane')
  await userEvent.type(canvas.getByLabelText('Last name'), 'Dough')
  await userEvent.type(canvas.getByLabelText('Email'), 'jane@dough.com')
  await userEvent.type(canvas.getByLabelText('Phone number'), '0612345678')
  await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
  await userEvent.type(canvas.getByLabelText('Streetname and housenumber'), 'Somestreet 14')
  await userEvent.type(canvas.getByLabelText('Postcode'), '1043DX')
  await userEvent.type(canvas.getByLabelText('City'), 'Amsterdam')
  await userEvent.click(canvas.getByRole('button', { name: 'Complete order' }))
}

export const PlacingOrder: Story = {
  parameters: WithItems.parameters,
  beforeEach: () => {
    mocked(placeOrder).mockReturnValue(new Promise(() => {}))
  },
  play: async (context) => {
    const { canvas } = context
    await completeCheckout(context)
    await expect(canvas.getByRole('button', { name: 'Complete order' })).toHaveAttribute(
      'aria-busy',
      'true'
    )
  },
}

/** The error stays on the page, and the cart and everything typed are kept for another try. */
export const OrderFailed: Story = {
  parameters: WithItems.parameters,
  beforeEach: () => {
    mocked(placeOrder).mockRejectedValue(new Error('offline'))
  },
  play: async (context) => {
    const { canvas } = context
    await completeCheckout(context)
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      'We could not place your order'
    )
    await expect(canvas.getByLabelText('City')).toHaveValue('Amsterdam')
    await expect(canvas.getByText('Cheeseburger')).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Complete order' })).toBeEnabled()
  },
}
