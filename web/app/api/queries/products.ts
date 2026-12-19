export const GET_PRODUCTS = `
  query GetProducts($first: Int!, $after: String) {
    products(first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        node {
          id
          title
          handle
          status
          variants(first: 10) {
            edges {
              node {
                id
                title
                price
                sku
                inventoryQuantity
              }
            }
          }
          images(first: 5) {
            edges {
              node {
                id
                url
                altText
              }
            }
          }
        }
      }
    }
  }
`;

export interface VariantNode {
  id: string;
  title: string;
  price: string;
  sku: string | null;
  inventoryQuantity: number;
}

export interface ImageNode {
  id: string;
  url: string;
  altText: string | null;
}

export interface ProductNode {
  id: string;
  title: string;
  handle: string;
  status: string;
  variants: {
    edges: Array<{
      node: VariantNode;
    }>;
  };
  images: {
    edges: Array<{
      node: ImageNode;
    }>;
  };
}

export interface PageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}

export interface GetProductsResponse {
  products: {
    pageInfo: PageInfo;
    edges: Array<{
      node: ProductNode;
    }>;
  };
}

export interface GetProductsVariables {
  first: number;
  after?: string;
}
