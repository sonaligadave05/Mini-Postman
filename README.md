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
- **Validation and error handling:** URL, method and JSON-body validation on both client and server; clear messages for timeouts, unknown hosts, blocked addresses and invalid input.
- **Per-user data:** every database query is filtered by the logged-in user, so users only see their own collections and requests.
- **Security protections in the proxy:** requests to localhost and private network addresses are blocked (SSRF protection), redirects are not followed, requests time out after 10 seconds, and responses are limited to 1 MB.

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
mini-postman/
├── server/
│   ├── config/db.js              MongoDB connection
│   ├── controllers/              auth, proxy, collections, saved requests
│   ├── middleware/               auth (JWT check), validate (error format)
│   ├── models/                   User, Collection, SavedRequest
│   ├── routes/                   auth, proxy, collections, requests
│   ├── utils/urlGuard.js         SSRF protection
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
   cd mini-postman
   ```
2. Install the backend dependencies:
   ```bash
   cd server
   npm install
   ```
3. Create your environment file. Copy `.env.example` to `.env` and fill in the values:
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

Demo video: [ADD YOUR LINK HERE]

## 8. AI development experience

[WRITE THIS IN YOUR OWN WORDS, 4 to 6 sentences. Be honest. For example: which parts you used Code0 for (understanding code, debugging, review), how you checked its output (tested every route in Thunder Client, read each file and explained it), one thing Code0 got wrong or that you changed, and what you learned.]

## 9. Code0 usage: specific tasks

[FILL EVERY ROW YOURSELF from your real Code0 sessions. Keep 3 to 5 rows. Delete the rows you did not do.]

| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|---|---|---|---|
| 1 | Explain the Express server setup (`server.js`) | [what it explained] | [what you checked] | [result] |
| 2 | Explain the JWT auth middleware and the expired-token case | [what it explained] | Sent a wrong token in Thunder Client and got `401 Token invalid or expired` | [result] |
| 3 | Security review of the proxy route | [what it found] | Tested `http://localhost:5000/api/health` and got the "blocked" message | [result] |
| 4 | Check whether one user can access another user's saved request | [what it said] | Logged in as a second user and confirmed the sidebar is empty | [result] |
| 5 | Explain `handleSave` (create vs update) | [what it explained] | Tested update and save-as-new in the UI | [result] |

---

## Testing

Testing was done manually, since the focus was on the main workflows:

- **Auth:** register, login, wrong password (401), access without a token (401).
- **Proxy:** GET, POST, PUT and DELETE against JSONPlaceholder; 404 from the target shown as a normal result; invalid JSON body; empty URL; unknown host; blocked local address.
- **Collections and saved requests:** create, rename, delete, save, reopen, update, save as new; data still present after a page refresh; a second user sees an empty sidebar.
- **Database:** passwords are stored as bcrypt hashes; requests are stored per user.

## Known limitations

- Automated tests are not included; testing was manual.
- Redirects from the target API are not followed (a deliberate security choice).
- DNS is checked before a request is sent, so a very advanced attacker could still use DNS rebinding. A production version should pin the resolved IP address.
- Request bodies support JSON only (no form-data or file uploads).
- A saved request cannot be moved to another collection; use "Save as new".
- The JWT is stored in `localStorage`, which is simple but exposed to cross-site scripting. A production version could use httpOnly cookies.
- Request history, environment variables and a webhook receiver are planned but not implemented.

## Author

Sonali Gadave
