import { ProductListingView } from '@/views/product-listing';

type HomeProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function Home({ searchParams }: HomeProps) {
  return <ProductListingView searchParams={searchParams} />;
}
