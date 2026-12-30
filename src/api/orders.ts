// Mealdrop has no order endpoint yet, so this stands in for the request.
export const placeOrder = () => new Promise<void>((resolve) => setTimeout(resolve, 1500))
