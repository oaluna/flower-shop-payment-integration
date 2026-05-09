import { trpc } from '@/providers/trpc';
import type { CartItem } from '@/types';

export function useCheckout() {
  const createSession = trpc.stripe.createSession.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
  });

  const checkout = async (cartItems: CartItem[]) => {
    const successUrl = `${window.location.origin}/checkout/success`;
    const cancelUrl = `${window.location.origin}/checkout/cancel`;

    await createSession.mutateAsync({
      items: cartItems.map((item) => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      successUrl,
      cancelUrl,
    });
  };

  return {
    checkout,
    isLoading: createSession.isPending,
    isError: createSession.isError,
    error: createSession.error,
  };
}
