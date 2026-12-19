export const GET_CUSTOMERS = `
  query GetCustomers($first: Int!) {
    customers(first: $first) {
      edges {
        node {
          id
          email
          firstName
          lastName
          phone
          createdAt
          updatedAt
          ordersCount
          addresses {
            id
            address1
            address2
            city
            province
            country
            zip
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

export interface AddressNode {
  id: string;
  address1: string;
  address2: string | null;
  city: string;
  province: string | null;
  country: string;
  zip: string;
}

export interface CustomerNode {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
  ordersCount: number;
  addresses: AddressNode[];
}

export interface PageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}

export interface GetCustomersResponse {
  customers: {
    edges: Array<{
      node: CustomerNode;
    }>;
    pageInfo: PageInfo;
  };
}

export interface GetCustomersVariables {
  first: number;
}
