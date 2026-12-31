const gatewayUrl = 'http://localhost:5000';

export const environment = {
  production: false,

  apiGatewayUrl: gatewayUrl,

  userApiUrl: `${gatewayUrl}/user/api`,

  productApiUrl: 'http://localhost:5000/product/api',

  orderApiUrl: `${gatewayUrl}/order/api`,

  cartApiUrl: 'http://localhost:5000/order/api/cart',

  wishlistApiUrl: 'http://localhost:5000/user/api/wishlist',

  ordersApiUrl: 'http://localhost:5000/order/api/orders',
};
  