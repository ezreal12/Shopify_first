export const UPDATE_ORDER = `
  mutation UpdateOrder($input: OrderInput!) {
    orderUpdate(input: $input) {
      order {
        id
        name
        note
        displayFulfillmentStatus
      }
      userErrors {
        field
        message
      }
    }
  }
`;

export interface OrderInput {
  id: string;
  note?: string;
}

export interface UserError {
  field: string[];
  message: string;
}

export interface OrderUpdateResult {
  id: string;
  name: string;
  note: string | null;
  displayFulfillmentStatus: string;
}

export interface UpdateOrderResponse {
  orderUpdate: {
    order: OrderUpdateResult | null;
    userErrors: UserError[];
  };
}

export interface UpdateOrderVariables {
  input: OrderInput;
}
