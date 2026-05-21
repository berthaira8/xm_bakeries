const errorResponse = (message) => ({
  description: message,
  content: {
    'application/json': {
      example: { message }
    }
  }
});

const idParameter = (name, description) => ({
  name,
  in: 'path',
  required: true,
  description,
  schema: { type: 'integer', example: 1 }
});

const openApiDocument = {
  openapi: '3.0.0',
  info: {
    title: 'XM Bakeries Backend API',
    version: '1.0.0',
    description: 'API documentation for authentication, products, customers, orders, reports, and tracking.'
  },
  tags: [
    { name: 'System' },
    { name: 'Authentication' },
    { name: 'Products' },
    { name: 'Customers' },
    { name: 'Orders' },
    { name: 'Reports' },
    { name: 'Protected' }
  ],
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Local development server'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      RegisterRequest: {
        type: 'object',
        required: ['full_name', 'email', 'password'],
        properties: {
          full_name: { type: 'string', example: 'Customer User' },
          email: { type: 'string', format: 'email', example: 'customer@example.com' },
          password: { type: 'string', example: 'Password123' },
          role: { type: 'string', enum: ['admin', 'sales_manager', 'customer'], example: 'customer' },
          phone: { type: 'string', nullable: true, example: '0780000000' },
          address: { type: 'string', nullable: true, example: 'Kigali' }
        }
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'customer@example.com' },
          password: { type: 'string', example: 'Password123' }
        }
      },
      ProductRequest: {
        type: 'object',
        required: ['category_id', 'name', 'price'],
        properties: {
          category_id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Chocolate Cake' },
          description: { type: 'string', nullable: true, example: 'Small chocolate cake' },
          price: { type: 'number', example: 5000 },
          quantity: { type: 'integer', example: 20 },
          reorder_level: { type: 'integer', example: 5 }
        }
      },
      CustomerRequest: {
        type: 'object',
        required: ['full_name', 'email', 'password'],
        properties: {
          full_name: { type: 'string', example: 'Customer User' },
          email: { type: 'string', format: 'email', example: 'customer@example.com' },
          password: { type: 'string', example: 'Password123' },
          phone: { type: 'string', nullable: true, example: '0780000000' },
          address: { type: 'string', nullable: true, example: 'Kigali' }
        }
      },
      OrderRequest: {
        type: 'object',
        required: ['delivery_location', 'items'],
        properties: {
          customer_id: { type: 'integer', example: 1 },
          delivery_location: { type: 'string', example: 'Kigali' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              required: ['product_id', 'quantity'],
              properties: {
                product_id: { type: 'integer', example: 1 },
                quantity: { type: 'integer', example: 2 }
              }
            }
          }
        }
      },
      OrderStatusRequest: {
        type: 'object',
        required: ['order_status'],
        properties: {
          order_status: {
            type: 'string',
            enum: ['pending', 'confirmed', 'delivering', 'delivered', 'cancelled'],
            example: 'confirmed'
          }
        }
      }
    }
  },
  paths: {
    '/': {
      get: {
        tags: ['System'],
        summary: 'API welcome endpoint',
        responses: {
          200: {
            description: 'API is running',
            content: {
              'application/json': {
                example: {
                  message: 'Welcome to XM Bakeries Backend API',
                  status: 'running'
                }
              }
            }
          }
        }
      }
    },
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        responses: {
          200: {
            description: 'Service health status',
            content: {
              'application/json': {
                example: {
                  status: 'ok',
                  service: 'xm-bakeries-backend'
                }
              }
            }
          }
        }
      }
    },
    '/api/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' }
            }
          }
        },
        responses: {
          201: errorResponse('User registered successfully'),
          400: errorResponse('Validation failed'),
          409: errorResponse('Email is already registered')
        }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Login and receive a JWT token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' }
            }
          }
        },
        responses: {
          200: errorResponse('Login successful'),
          400: errorResponse('Validation failed'),
          401: errorResponse('Invalid email or password')
        }
      }
    },
    '/api/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get the authenticated user',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Current user',
            content: {
              'application/json': {
                example: {
                  user: {
                    id: 1,
                    full_name: 'Customer User',
                    email: 'customer@example.com',
                    role: 'customer',
                    phone: '0780000000',
                    address: 'Kigali'
                  }
                }
              }
            }
          },
          401: errorResponse('Authentication token is required'),
          404: errorResponse('User not found')
        }
      }
    },
    '/api/products': {
      get: {
        tags: ['Products'],
        summary: 'Search, filter, and sort products',
        parameters: [
          { name: 'name', in: 'query', schema: { type: 'string' } },
          { name: 'category_id', in: 'query', schema: { type: 'integer' } },
          { name: 'min_price', in: 'query', schema: { type: 'number' } },
          { name: 'max_price', in: 'query', schema: { type: 'number' } },
          { name: 'min_quantity', in: 'query', schema: { type: 'integer' } },
          { name: 'max_quantity', in: 'query', schema: { type: 'integer' } },
          {
            name: 'sort_by',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['name', 'price', 'quantity', 'category_name', 'created_at']
            }
          },
          {
            name: 'sort_order',
            in: 'query',
            schema: { type: 'string', enum: ['asc', 'desc'] }
          }
        ],
        responses: {
          200: {
            description: 'Products list',
            content: {
              'application/json': {
                example: {
                  products: []
                }
              }
            }
          },
          400: errorResponse('Validation failed')
        }
      },
      post: {
        tags: ['Products'],
        summary: 'Create a product',
        description: 'Requires admin or sales_manager role.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProductRequest' }
            }
          }
        },
        responses: {
          201: errorResponse('Product created successfully'),
          400: errorResponse('Category does not exist'),
          401: errorResponse('Authentication token is required'),
          403: errorResponse('You are not allowed to access this route')
        }
      }
    },
    '/api/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Get one product',
        parameters: [idParameter('id', 'Product ID')],
        responses: {
          200: {
            description: 'Product details',
            content: {
              'application/json': {
                example: {
                  product: {
                    id: 1,
                    category_id: 1,
                    category_name: 'Cakes',
                    name: 'Chocolate Cake',
                    description: 'Small chocolate cake',
                    price: '5000.00',
                    quantity: 20,
                    reorder_level: 5
                  }
                }
              }
            }
          },
          404: errorResponse('Product not found')
        }
      },
      put: {
        tags: ['Products'],
        summary: 'Update a product',
        description: 'Requires admin or sales_manager role.',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter('id', 'Product ID')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProductRequest' }
            }
          }
        },
        responses: {
          200: errorResponse('Product updated successfully'),
          400: errorResponse('Category does not exist'),
          401: errorResponse('Authentication token is required'),
          403: errorResponse('You are not allowed to access this route'),
          404: errorResponse('Product not found')
        }
      },
      delete: {
        tags: ['Products'],
        summary: 'Delete a product',
        description: 'Requires admin role.',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter('id', 'Product ID')],
        responses: {
          200: errorResponse('Product deleted successfully'),
          401: errorResponse('Authentication token is required'),
          403: errorResponse('You are not allowed to access this route'),
          404: errorResponse('Product not found'),
          409: errorResponse('Product cannot be deleted because it is used in existing orders')
        }
      }
    },
    '/api/customers': {
      get: {
        tags: ['Customers'],
        summary: 'List customers',
        description: 'Requires admin or sales_manager role.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Customers list',
            content: {
              'application/json': {
                example: {
                  customers: []
                }
              }
            }
          },
          401: errorResponse('Authentication token is required'),
          403: errorResponse('You are not allowed to access this route')
        }
      },
      post: {
        tags: ['Customers'],
        summary: 'Create a customer',
        description: 'Requires admin or sales_manager role.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CustomerRequest' }
            }
          }
        },
        responses: {
          201: errorResponse('Customer created successfully'),
          400: errorResponse('Validation failed'),
          401: errorResponse('Authentication token is required'),
          403: errorResponse('You are not allowed to access this route'),
          409: errorResponse('Email is already registered')
        }
      }
    },
    '/api/customers/{id}': {
      get: {
        tags: ['Customers'],
        summary: 'Get one customer',
        description: 'Requires admin or sales_manager role.',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter('id', 'Customer ID')],
        responses: {
          200: {
            description: 'Customer details',
            content: {
              'application/json': {
                example: {
                  customer: {
                    id: 1,
                    full_name: 'Customer User',
                    email: 'customer@example.com',
                    role: 'customer',
                    phone: '0780000000',
                    address: 'Kigali'
                  }
                }
              }
            }
          },
          404: errorResponse('Customer not found')
        }
      },
      put: {
        tags: ['Customers'],
        summary: 'Update a customer',
        description: 'Requires admin or sales_manager role. Password is optional.',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter('id', 'Customer ID')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CustomerRequest' }
            }
          }
        },
        responses: {
          200: errorResponse('Customer updated successfully'),
          400: errorResponse('Validation failed'),
          404: errorResponse('Customer not found'),
          409: errorResponse('Email is already registered')
        }
      },
      delete: {
        tags: ['Customers'],
        summary: 'Delete a customer',
        description: 'Requires admin or sales_manager role.',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter('id', 'Customer ID')],
        responses: {
          200: errorResponse('Customer deleted successfully'),
          404: errorResponse('Customer not found'),
          409: errorResponse('Customer cannot be deleted because they have existing orders')
        }
      }
    },
    '/api/orders': {
      get: {
        tags: ['Orders'],
        summary: 'List orders',
        description: 'Customers see their own orders. Admins and sales managers see all orders.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'customer_id',
            in: 'query',
            description: 'Staff-only filter by customer ID.',
            schema: { type: 'integer' }
          }
        ],
        responses: {
          200: {
            description: 'Orders list',
            content: {
              'application/json': {
                example: {
                  orders: []
                }
              }
            }
          },
          401: errorResponse('Authentication token is required')
        }
      },
      post: {
        tags: ['Orders'],
        summary: 'Place an order and deduct inventory',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/OrderRequest' }
            }
          }
        },
        responses: {
          201: errorResponse('Order placed successfully'),
          400: errorResponse('Customer does not exist'),
          401: errorResponse('Authentication token is required'),
          409: errorResponse('Insufficient stock for product')
        }
      }
    },
    '/api/orders/{id}': {
      get: {
        tags: ['Orders'],
        summary: 'View one order with its items',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter('id', 'Order ID')],
        responses: {
          200: {
            description: 'Order details',
            content: {
              'application/json': {
                example: {
                  order: {
                    id: 1,
                    customer_id: 1,
                    customer_name: 'Customer User',
                    order_status: 'pending',
                    delivery_location: 'Kigali',
                    total_amount: '10000.00',
                    items: []
                  }
                }
              }
            }
          },
          403: errorResponse('You are not allowed to access this order'),
          404: errorResponse('Order not found')
        }
      }
    },
    '/api/orders/{id}/tracking': {
      get: {
        tags: ['Orders'],
        summary: 'Track an order status',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter('id', 'Order ID')],
        responses: {
          200: {
            description: 'Order tracking details',
            content: {
              'application/json': {
                example: {
                  order: {
                    id: 1,
                    customer_id: 1,
                    order_status: 'confirmed',
                    tracking: [
                      { status: 'pending', completed: true, current: false },
                      { status: 'confirmed', completed: true, current: true },
                      { status: 'delivering', completed: false, current: false },
                      { status: 'delivered', completed: false, current: false }
                    ]
                  }
                }
              }
            }
          },
          403: errorResponse('You are not allowed to track this order'),
          404: errorResponse('Order not found')
        }
      }
    },
    '/api/orders/{id}/status': {
      patch: {
        tags: ['Orders'],
        summary: 'Update order status',
        description: 'Requires admin or sales_manager role.',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter('id', 'Order ID')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/OrderStatusRequest' }
            }
          }
        },
        responses: {
          200: errorResponse('Order status updated successfully'),
          400: errorResponse('Validation failed'),
          403: errorResponse('You are not allowed to update order status'),
          404: errorResponse('Order not found')
        }
      }
    },
    '/api/reports/sales': {
      get: {
        tags: ['Reports'],
        summary: 'View sales report',
        description: 'Requires admin or sales_manager role.',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'start_date', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'end_date', in: 'query', schema: { type: 'string', format: 'date' } }
        ],
        responses: {
          200: {
            description: 'Sales report',
            content: {
              'application/json': {
                example: {
                  filters: { start_date: '2026-01-01', end_date: '2026-01-31' },
                  summary: { order_count: 5, total_sales: '50000.00', items_sold: 12 },
                  by_product: [],
                  by_day: []
                }
              }
            }
          },
          400: errorResponse('Validation failed')
        }
      }
    },
    '/api/reports/inventory': {
      get: {
        tags: ['Reports'],
        summary: 'View inventory report',
        description: 'Requires admin or sales_manager role.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Inventory report',
            content: {
              'application/json': {
                example: {
                  summary: {
                    product_count: 10,
                    total_units: 250,
                    inventory_value: '1200000.00',
                    low_stock_count: 2
                  },
                  low_stock: [],
                  by_category: []
                }
              }
            }
          }
        }
      }
    },
    '/api/protected/customer': {
      get: {
        tags: ['Protected'],
        summary: 'Customer protected test route',
        description: 'Requires customer or admin role.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: errorResponse('Customer protected route accessed successfully'),
          401: errorResponse('Authentication token is required'),
          403: errorResponse('You are not allowed to access this route')
        }
      }
    },
    '/api/protected/admin': {
      get: {
        tags: ['Protected'],
        summary: 'Admin protected test route',
        description: 'Requires admin role.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: errorResponse('Admin protected route accessed successfully'),
          401: errorResponse('Authentication token is required'),
          403: errorResponse('You are not allowed to access this route')
        }
      }
    }
  }
};

module.exports = openApiDocument;
