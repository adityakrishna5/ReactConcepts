import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit'

export interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  image: string
}

export interface CartState {
  items: CartItem[]
  couponCode: string | null
  discountPct: number
}

const initialState: CartState = {
  items: [],
  couponCode: null,
  discountPct: 0,
}

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<Omit<CartItem, 'quantity'>>) {
      const existing = state.items.find((i) => i.id === action.payload.id)
      if (existing) {
        existing.quantity++
      } else {
        state.items.push({ ...action.payload, quantity: 1 })
      }
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.id !== action.payload)
    },
    updateQuantity(state, action: PayloadAction<{ id: string; quantity: number }>) {
      const item = state.items.find((i) => i.id === action.payload.id)
      if (item) {
        item.quantity = Math.max(0, action.payload.quantity)
        if (item.quantity === 0) {
          state.items = state.items.filter((i) => i.id !== action.payload.id)
        }
      }
    },
    applyCoupon(state, action: PayloadAction<string>) {
      const coupons: Record<string, number> = { SAVE10: 10, SAVE20: 20, SAVE50: 50 }
      const code = action.payload.toUpperCase()
      if (coupons[code]) {
        state.couponCode = code
        state.discountPct = coupons[code]
      }
    },
    clearCart(state) {
      state.items = []
      state.couponCode = null
      state.discountPct = 0
    },
  },
})

export const { addToCart, removeFromCart, updateQuantity, applyCoupon, clearCart } =
  cartSlice.actions

// ─── Memoized Selectors with createSelector ───────────────────────────────────
const selectCartItems = (state: { cart: CartState }) => state.cart.items
const selectDiscountPct = (state: { cart: CartState }) => state.cart.discountPct

export const selectCartCount = createSelector(selectCartItems, (items) =>
  items.reduce((acc, item) => acc + item.quantity, 0)
)

export const selectCartSubtotal = createSelector(selectCartItems, (items) =>
  items.reduce((acc, item) => acc + item.price * item.quantity, 0)
)

export const selectCartTotal = createSelector(
  selectCartSubtotal,
  selectDiscountPct,
  (subtotal, discountPct) => subtotal * (1 - discountPct / 100)
)

export default cartSlice.reducer
