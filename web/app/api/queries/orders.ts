export const GET_ORDERS = `
  query GetOrders($first: Int!, $query: String) {
    orders(first: $first, query: $query) {
      edges {
        node {
          id
          name
          createdAt
          displayFinancialStatus
          displayFulfillmentStatus
          customer {
            id
            email
            firstName
            lastName
          }
          lineItems(first: 10) {
            edges {
              node {
                id
                title
                quantity
                originalUnitPriceSet {
                  shopMoney {
                    amount
                    currencyCode
                  }
                }
              }
            }
          }
          totalPriceSet {
            shopMoney {
              amount
              currencyCode
            }
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

export interface MoneyV2 {
  amount: string;
  currencyCode: string;
}

export interface LineItemNode {
  id: string;
  title: string;
  quantity: number;
  originalUnitPriceSet: {
    shopMoney: MoneyV2;
  };
}

export interface CustomerNode {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}

export interface OrderNode {
  id: string;
  name: string;
  createdAt: string;
  displayFinancialStatus: string;
  displayFulfillmentStatus: string;
  customer: CustomerNode;
  lineItems: {
    edges: Array<{
      node: LineItemNode;
    }>;
  };
  totalPriceSet: {
    shopMoney: MoneyV2;
  };
}

export interface PageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}

export interface GetOrdersResponse {
  orders: {
    edges: Array<{
      node: OrderNode;
    }>;
    pageInfo: PageInfo;
  };
}

export interface GetOrdersVariables {
  first: number;
  query?: string;
}
