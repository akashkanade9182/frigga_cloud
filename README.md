# CafePOS

CafePOS is a smart cafe ordering and notification system. It provides cashier workflows for managing a menu and placing orders, a real-time kitchen dashboard for preparing orders, and customer-facing order tracking and notifications.

## Frontend:-https://frigga-cloud-cxck30eo3-akashkanade9182s-projects.vercel.app/select-dashboard
## Backkend:-https://frigga-cloud-1ozg.vercel.app/

## Features

- Cashier overview with daily sales, order totals, payment summary, recent orders, and order lookup by bill ID or token.
- Order creation with customer details, optional email, products, offers, and payment method recording.
- Product and category management.
- Offer creation and management with percentage or fixed discounts.
- Order history with status filters, pagination, and order details.
- Kitchen views for confirmed, preparing, and ready orders, with live order updates over Socket.IO.
- Order status progression and live status updates for cashier and customer tracking screens.
- Customer tracking page with browser push notifications and optional email updates for confirmation, preparation, and ready status.
- Indian Rupee (INR) formatting for displayed prices and totals.
- Responsive React and Material UI dashboard.

## Technologies

**Frontend:** React 18, TypeScript, Vite, Material UI, Axios, Socket.IO Client.

**Backend:** Node.js, Express 5, TypeScript, MongoDB, Mongoose, Zod, Socket.IO, Nodemailer, Web Push.

## Application architecture

```text
frontend/src/
  components/       Shared UI components
  features/         Cashier, kitchen, order, catalog, offer, and tracking pages
  services/         Axios API clients and Socket.IO client
  types/            Frontend TypeScript data types
  utils/            Formatting and error helpers

backend/src/
  config/           Environment and MongoDB configuration
  controllers/      HTTP request and response handlers
  middleware/       Error handling and request middleware
  models/           Mongoose schemas
  routes/           REST API route definitions
  services/         Business logic, email, and notifications
  validators/       Zod request validation
  app.ts            Express app and API route mounting
  server.ts         Database, HTTP, and Socket.IO startup
```

Typical API flow is **route → validator/controller → service → Mongoose model**, with the shared error middleware formatting failures. The frontend calls the API through its shared Axios instance. Socket.IO sends order-created and order-status updates to active screens.

## Prerequisites

- Node.js and npm (Node.js 20 or newer recommended).
- A MongoDB database, local or hosted.
- SMTP credentials if you want to send customer emails. Email is optional when SMTP is not configured.
- VAPID keys if you want to enable browser push notifications.

## Setup

Clone or open the project, then install dependencies in both applications:

```bash
cd backend
npm install

cd ../frontend
npm install
```

Create the backend environment file by copying the example:

```powershell
# Run from the repository root in PowerShell
Copy-Item backend/.env.example backend/.env
```

Set `MONGODB_URI` in `backend/.env` to your MongoDB connection string. The example uses a local database. Configure `PORT` and `CLIENT_URL` if your local ports differ.

Optional backend settings:

| Variable | Purpose |
| --- | --- |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | SMTP delivery for customer emails |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Browser push notifications |

Keep real credentials in `.env`; do not commit them. The frontend reads its API and notification settings from `frontend/.env` (copy `frontend/.env.example` if you need to change its defaults). `VITE_API_URL` should point to the backend API, and `VITE_SOCKET_URL` should point to the backend server origin.

## Run the application

Start the backend in one terminal:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open the Vite URL shown in the frontend terminal (normally `http://localhost:5173`). The backend listens on port `5000` by default. Check that the API is running at `http://localhost:5000/api/health`.

To create production builds:

```bash
cd backend
npm run build

cd ../frontend
npm run build
```

## Demonstration

Watch the CafePOS demonstration video: [Open the demo on YouTube](https://youtu.be/8I712cG5Gkc).

## Main API resources

- `/api/categories`
- `/api/products`
- `/api/offers`
- `/api/orders`
- `/api/notifications`
- `/api/health`

  ## AI-Assisted Development Activities

**AI Tool Used:** Codex (used as an alternative to Code0 due to connection issues).

The following development activities involved AI-assisted code generation and implementation:

### 1. Backend API Development
- Used AI assistance to implement Product, Category and Offer CRUD APIs.
- Generated Mongoose models, controllers, services, routes and Zod validations.
- Independently reviewed the API logic and verified TypeScript builds.

### 2. Cashier POS and Order Management
- Used AI assistance to implement cart management, checkout and order processing.
- Implemented server-side price and discount calculations, unique order token generation and order history.
- Reviewed the business logic and verified frontend and backend builds.

### 3. Real-Time Kitchen Dashboard
- Used AI assistance to implement Socket.IO integration for real-time order creation and status synchronization between Cashier and Kitchen dashboards.
- Reviewed event handling, duplicate prevention and order status update logic.

### 4. Customer Notifications
- Used AI assistance to implement customer order tracking, browser push notifications and email notifications using Nodemailer and SMTP.
- Reviewed notification triggers, error handling and customer data privacy.

### Independent Verification
- Reviewed and understood the AI-generated code before integration.
- Verified backend TypeScript and frontend TypeScript/Vite builds.
- Identified runtime testing requirements for API integration, real-time notifications and email delivery.
