export interface TokensResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}
