# Authentication and Authorization

Task 2 adds user registration, login, password security, role-based access, and protected routes.

## Auth Endpoints

### Register

`POST /api/auth/register`

Example body:

```json
{
  "full_name": "Admin User",
  "email": "admin@example.com",
  "password": "Password123",
  "role": "admin",
  "phone": "0780000000",
  "address": "Kigali"
}
```

Allowed roles:
- `admin`
- `sales_manager`
- `customer`

Passwords are hashed with bcrypt before being saved in MySQL.

### Login

`POST /api/auth/login`

Example body:

```json
{
  "email": "admin@example.com",
  "password": "Password123"
}
```

The response includes a JWT token.

### Current User

`GET /api/auth/me`

Requires this header:

```text
Authorization: Bearer YOUR_TOKEN
```

## Protected Routes

### Customer Route

`GET /api/protected/customer`

Allowed roles:
- `customer`
- `admin`

### Admin Route

`GET /api/protected/admin`

Allowed roles:
- `admin`
