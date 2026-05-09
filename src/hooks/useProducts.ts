import { trpc } from '@/providers/trpc';

export function useProducts() {
  const utils = trpc.useUtils();
  
  const productsQuery = trpc.product.list.useQuery(undefined, {
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const getById = (id: number) => {
    return trpc.product.getById.useQuery({ id }, {
      enabled: !!id,
    });
  };

  const getByCategory = (category: string) => {
    return trpc.product.getByCategory.useQuery({ category }, {
      enabled: !!category,
    });
  };

  return {
    products: productsQuery.data ?? [],
    isLoading: productsQuery.isLoading,
    isError: productsQuery.isError,
    error: productsQuery.error,
    getById,
    getByCategory,
    refetch: () => utils.product.list.invalidate(),
  };
}
