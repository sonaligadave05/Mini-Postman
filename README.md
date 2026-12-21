# Mini Postman

A lightweight, MERN-stack web tool for testing REST APIs. Developers can send GET, POST, PUT and DELETE requests from the browser, read formatted JSON responses with status code, time and size, and save their requests into collections stored in MongoDB.

> Built as the practical MERN Assessment for the Software Developer Intern role at Frigga Cloud.

---

## 1. Project name and description

**Mini Postman** solves a simple everyday problem: developers constantly test endpoints and need a quick place to keep and reuse those requests, without installing a heavy desktop app. Each user has a private account, can organize requests into collections, and can reopen and re-run any saved request in one click.

## 2. Features and functionality

- **Authentication:** register and log in with email and password (bcrypt-hashed passwords, JWT tokens, protected routes).
- **Request builder:** choose a method (GET, POST, PUT, DELETE), enter a URL, add query params and headers as key/value rows, and write a JSON body.
- **Response viewer:** colour-coded status badge, response time, response size, pretty-printed JSON body and response headers.
- **Collections:** create, rename and delete collections (folders of requests).
- **Saved requests:** save a request into a collection, reopen it, update it, save it as a copy, or delete it.
- **Validation and error handling:** the server validates the URL, method, headers and params and limits request body size; the browser checks that the JSON body is valid. Clear messages are shown for timeouts, unknown hosts, blocked addresses and invalid input.
- **Per-user data:** every database query is filtered by the logged-in user, so users only see their own collections and requests.
- **Security protections in the proxy:** requests to localhost and private or reserved network addresses are blocked (SSRF protection), redirects are not followed, requests time out after 10 seconds, and responses are limited to 1 MB.

## 3. Technologies used

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express 5 |
| Frontend | React (Vite), React Router, Axios |
| Auth | JSON Web Tokens (jsonwebtoken), bcryptjs |
| Validation | express-validator |
| AI development tool | Code0 VS Code extension |

## 4. Application architecture

Browsers block direct calls to most third-party APIs (CORS). So the React app never calls the target API itself. It sends the request details to this project's own Express server, which makes the real call and returns the result. This server-side "proxy" is the heart of the app.

```
React UI  ──►  Express /api/proxy  ──►  Target API (any public URL)
   │                  │
   │                  └──►  MongoDB (users, collections, saved requests)
   └──►  Express /api/auth, /api/collections, /api/requests
```

### Folder structure

```
Mini-Postman/
├── docs/screenshots/             images used in this README
├── server/
│   ├── config/db.js              MongoDB connection
│   ├── controllers/              auth, proxy, collections, saved requests
│   ├── middleware/               auth (JWT check), validate (error format)
│   ├── models/                   User, Collection, SavedRequest
│   ├── routes/                   auth, proxy, collections, requests
│   ├── utils/urlGuard.js         SSRF protection
│   ├── .env.example              example environment variables
│   └── server.js                 app entry point, central error handler
└── client/
    └── src/
        ├── api.js                Axios instance that adds the JWT token
        ├── context/AuthContext.jsx   login state shared across the app
        ├── components/           Sidebar, SaveRequestForm, RequestBuilder,
        │                         ResponseViewer, KeyValueEditor, ProtectedRoute
        └── pages/                Login, Register, Dashboard
```

### API endpoints

All routes except register and login require the header `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in, receive a token |
| GET | `/api/auth/me` | Get the logged-in user |
| POST | `/api/proxy` | Send a request to any public URL and return the result |
| GET / POST | `/api/collections` | List / create collections |
| PUT / DELETE | `/api/collections/:id` | Rename / delete a collection (also deletes its requests) |
| GET / POST | `/api/requests` | List (optional `?collection=id`) / save a request |
| PUT / DELETE | `/api/requests/:id` | Update / delete a saved request |

## 5. Setup and installation

**Prerequisites:** Node.js 18 or newer, npm, and MongoDB (a local installation or a free MongoDB Atlas cluster).

1. Clone the repository:
   ```bash
   git clone https://github.com/sonaligadave05/Mini-Postman.git
   cd Mini-Postman
   ```
2. Install the backend dependencies:
   ```bash
   cd server
   npm install
   ```
3. Create your environment file. Copy `.env.example` to `.env` (on Windows: `copy .env.example .env`) and fill in the values:
   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/mini-postman
   JWT_SECRET=replace_with_a_long_random_string
   ```
4. Install the frontend dependencies:
   ```bash
   cd ../client
   npm install
   ```

## 6. Running the application

Open two terminals.

**Terminal 1, backend:**
```bash
cd server
npm run dev
```
You should see `Server running on port 5000` and `MongoDB connected`.

**Terminal 2, frontend:**
```bash
cd client
npm run dev
```

Open the address Vite prints (usually http://localhost:5173), register an account, and send your first request. A good first test is `GET https://jsonplaceholder.typicode.com/todos/1`.

The Vite dev server forwards every `/api` call to the Express server on port 5000, so no extra CORS setup is needed.

## 7. Screenshots

| Screen | Image |
|---|---|
| Login | ![Login](docs/screenshots/login.png) |
| Request builder with a response | ![Builder](docs/screenshots/builder.png) |
| Collections sidebar with saved requests | ![Collections](docs/screenshots/collections.png) |
| Error handling (blocked address / 404) | ![Errors](docs/screenshots/errors.png) |

## 8. AI development experience

I used the **Code0 VS Code extension** as a reviewer and explainer while building the project. I asked it to explain my server file, to explain the JWT authentication middleware, and to review the proxy route for security problems. These three sessions are listed in section 9. Code0 was most useful for the security review, because it listed attack ideas I would not have thought of myself.

I did not accept its answers blindly. For every session I ran my own check: I restarted the server and opened the health route, sent wrong and missing tokens in Thunder Client, and tested blocked addresses against the proxy. I also compared Code0's claims with the real code. For example, it said the request body was not size-limited, but Express already rejects bodies over 100 KB by default, and it flagged header forwarding, which is intentional in an API testing tool. It also offered to automatically fix all issues. I did not apply that, because large automatic changes are hard to explain.

I also used a general-purpose AI assistant (Claude) to plan the project, learn concepts such as JWT and proxies, and generate starter code for the backend and React components. I built the project step by step, tested each part before moving on, and went through the code so that I can explain how it works. The Code0 security review led me to look at more address formats. While testing with help from the AI assistant, we found that my original hand-written IP check missed some forms, such as an IPv4-mapped IPv6 loopback address. I replaced it with Node's built-in `BlockList`, which covers more ranges. What I learned is that AI output needs testing and questioning, and that security checks are easy to get slightly wrong.

## 9. Code0 usage: specific tasks

| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|---|---|---|---|
| 1 | Explain the Express server setup (`server.js`) | Explained the file line by line: loading `.env`, connecting to MongoDB, CORS, JSON parsing, the health route, the four route groups and the central error handler. | Restarted the server with `npm run dev` and opened `/api/health`, which returned `{"status":"ok"}`. | Understood that the order of `app.use` matters, so the error handler must be last. Noted that `cors()` allows all origins, which should be restricted in production. |
| 2 | Explain the JWT auth middleware (`auth.js`), including missing and expired tokens | Explained how the middleware reads the `Authorization` header, verifies the token with the secret, loads the user and only then calls `next()`. | Called `GET /api/auth/me` in Thunder Client with `Bearer abc` (401 "Token invalid or expired") and with no header (401 "Not authorized, no token"). | Understood that the route is blocked unless `next()` is called, and that expired and tampered tokens share one error message. Tokens are set to last 7 days. |
| 3 | Security review of the proxy route (`proxyController.js`, `urlGuard.js`) | Listed five findings: DNS rebinding, incomplete private-IP ranges, unrestricted header forwarding, no rate limiting and missing body validation. | Confirmed that `http://localhost:5000/api/health` and `http://127.0.0.1:5000/api/health` are blocked with a 400. Checked each finding against the code: the body finding was incomplete (Express already limits body size) and header forwarding is intentional. | Replaced my IP check with Node's `BlockList` to cover more private and reserved ranges, including IPv4-mapped IPv6 addresses. DNS rebinding and rate limiting are documented as known limitations. |

---

## Testing

Testing was done manually, focusing on the main workflows:

- **Auth:** register, login, wrong password (401), access without a token (401), invalid token (401).
- **Proxy:** GET, POST, PUT and DELETE against JSONPlaceholder; a 404 from the target is shown as a normal result; invalid JSON body; empty URL; unknown host; blocked local addresses (`localhost`, `127.0.0.1` and an IPv4-mapped IPv6 loopback address).
- **Collections and saved requests:** create, rename, delete, save, reopen, update, save as new; data still present after a page refresh; a second user sees an empty sidebar.
- **Database:** passwords are stored as bcrypt hashes; requests are stored per user.

## Known limitations

- Automated tests are not included; testing was manual.
- Redirects from the target API are not followed (a deliberate security choice).
- DNS is checked before a request is sent, so a very advanced attacker could still use DNS rebinding. A production version should pin the resolved IP address.
- The proxy has no rate limiting, so a user could send many requests at once.
- Request headers are forwarded exactly as typed, which an API testing tool needs, but a shared production deployment should restrict them.
- CORS allows all origins during development; production should allow only the frontend's address.
- Request bodies support JSON only (no form-data or file uploads).
- A saved request cannot be moved to another collection; use "Save as new".
- The JWT is stored in `localStorage`, which is simple but exposed to cross-site scripting. A production version could use httpOnly cookies.
- Request history, environment variables and a webhook receiver are planned but not implemented.

## Author

Sonali Gadave
