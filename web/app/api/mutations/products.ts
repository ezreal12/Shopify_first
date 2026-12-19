export const UPDATE_PRODUCT = `
  mutation UpdateProduct($input: ProductInput!) {
    productUpdate(input: $input) {
      product {
        id
        title
        status
        handle
      }
      userErrors {
        field
        message
      }
    }
  }
`;

export interface ProductInput {
  id: string;
  title?: string;
  status?: string;
  handle?: string;
}

export interface UserError {
  field: string[];
  message: string;
}

export interface ProductUpdateResult {
  id: string;
  title: string;
  status: string;
  handle: string;
}

export interface UpdateProductResponse {
  productUpdate: {
    product: ProductUpdateResult | null;
    userErrors: UserError[];
  };
}

export interface UpdateProductVariables {
  input: ProductInput;
}
