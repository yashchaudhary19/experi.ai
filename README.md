# 🥫 experi.ai — AI-Powered Expiry Tracker

> **Stop wasting food. Start tracking smarter.**  
> experi.ai is a full-stack application that uses OCR, barcode scanning, and AI to help you track product expiry dates, get personalized recipe recommendations, and receive Telegram notifications before food goes bad.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📷 **Smart Scanning** | Upload a product image — barcode & expiry date are auto-detected via OCR |
| 📦 **Inventory Management** | Add, edit, and delete products with full expiry tracking |
| 🤖 **AI Recipe Suggestions** | Get Michelin-star-quality recipes from Groq (LLaMA 3.3) for items expiring soon |
| 🔔 **Telegram Notifications** | Automated daily alerts sent directly to your Telegram chat |
| 🔐 **User Authentication** | Secure JWT-based login and registration |
| ⏰ **Background Scheduler** | APScheduler runs daily expiry checks automatically |

---

## 🏗️ Architecture

```
experi.ai/
├── app/                        # FastAPI Backend
│   ├── main.py                 # App entry point, middleware, router registration
│   ├── database.py             # SQLAlchemy engine & session setup (PostgreSQL)
│   ├── auth/                   # JWT authentication logic
│   ├── config/                 # Groq API client configuration
│   ├── models/                 # SQLAlchemy ORM models (User, Product)
│   ├── routes/                 # API route handlers
│   │   ├── auth_routes.py      # /auth — register, login
│   │   ├── product_routes.py   # /products — CRUD for inventory
│   │   ├── scan_routes.py      # /scan-product — image upload & AI parsing
│   │   ├── reminder_routes.py  # /reminders — expiry reminders
│   │   └── recipe_routes.py    # /recipes — AI recipe generation
│   └── services/               # Business logic layer
│       ├── ocr_service.py      # OCR.space API integration
│       ├── barcode_service.py  # pyzbar barcode detection
│       ├── expiry_service.py   # Regex-based date parsing from OCR text
│       ├── product_lookup_service.py  # Barcode → product name lookup
│       ├── recipe_service.py   # Groq LLaMA recipe generation
│       ├── expiry_checker.py   # Per-product Telegram alert logic
│       ├── reminder_service.py # Internal reminder checks
│       ├── telegram_service.py # Telegram Bot API message sender
│       ├── telegram_poller.py  # Polls Telegram to link user chat IDs
│       └── scheduler_service.py# APScheduler setup (daily check + polling)
│
├── frontend/                   # React + Vite Frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Auth.jsx        # Login / Register
│   │   │   ├── Dashboard.jsx   # Overview & stats
│   │   │   ├── Inventory.jsx   # Product list & management
│   │   │   ├── ScanProduct.jsx # Camera/upload scan UI
│   │   │   ├── AddProduct.jsx  # Manual product entry form
│   │   │   └── Recipes.jsx     # AI recipe display
│   │   ├── components/         # Shared UI components
│   │   ├── services/           # Axios API service wrappers
│   │   ├── App.jsx             # Router setup
│   │   └── main.jsx            # React entry point
│   └── package.json
│
├── trigger_expiry.py           # Manual script to trigger expiry checks
├── requirements.txt            # Python dependencies
└── .env                        # Environment variables (see below)
```

---

## 🛠️ Tech Stack

**Backend**
- [FastAPI](https://fastapi.tiangolo.com/) — high-performance Python API framework
- [SQLAlchemy](https://www.sqlalchemy.org/) + [PostgreSQL](https://www.postgresql.org/) — ORM & database
- [APScheduler](https://apscheduler.readthedocs.io/) — background job scheduling
- [OCR.space API](https://ocr.space/) — cloud OCR for text extraction from images
- [pyzbar](https://github.com/NaturalHistoryMuseum/pyzbar) + [OpenCV](https://opencv.org/) — barcode detection
- [Groq (LLaMA 3.3 70B)](https://groq.com/) — AI recipe generation
- [Telegram Bot API](https://core.telegram.org/bots/api) — push notifications
- [python-jose](https://python-jose.readthedocs.io/) + [passlib](https://passlib.readthedocs.io/) — JWT auth & password hashing

**Frontend**
- [React 18](https://react.dev/) + [Vite](https://vitejs.dev/) — fast, modern UI
- [React Router v6](https://reactrouter.com/) — client-side routing
- [Tailwind CSS](https://tailwindcss.com/) — utility-first styling
- [Framer Motion](https://www.framer.com/motion/) — animations
- [Axios](https://axios-http.com/) — HTTP client
- [Lucide React](https://lucide.dev/) — icon library

---

## ⚙️ Setup & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL (running locally or remote)
- A [Telegram Bot Token](https://core.telegram.org/bots#botfather) *(optional, for notifications)*
- An [OCR.space API Key](https://ocr.space/ocrapi) *(free tier available)*
- A [Groq API Key](https://console.groq.com/) *(free tier available)*

---

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/experi.ai.git
cd experi.ai
```

### 2. Backend Setup

```bash
# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\activate        # Windows
# source venv/bin/activate     # macOS/Linux

# Install dependencies
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
# Database
DATABASE_URL=postgresql://postgres:yourpassword@localhost/expiry_tracker

# JWT Secret
SECRET_KEY=your_super_secret_key_here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# OCR.space
OCR_API_KEY=your_ocr_space_api_key

# Groq AI
GROQ_API_KEY=your_groq_api_key

# Telegram Bot
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
```

### 4. Create the Database

```bash
# In PostgreSQL, create the database
psql -U postgres -c "CREATE DATABASE expiry_tracker;"

# Tables are created automatically on first app startup
```

### 5. Run the Backend

```bash
uvicorn app.main:app --reload
```

API will be available at `http://localhost:8000`  
Interactive docs at `http://localhost:8000/docs`

### 6. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at `http://localhost:5173`

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/auth/login` | Login and receive a JWT token |
| `GET` | `/products/` | List all products in inventory |
| `POST` | `/products/` | Add a product manually |
| `PUT` | `/products/{id}` | Update a product |
| `DELETE` | `/products/{id}` | Delete a product |
| `POST` | `/scan-product/` | Upload image for OCR + barcode scan |
| `GET` | `/recipes/` | Get AI recipe suggestions for expiring items |
| `GET` | `/reminders/` | List active expiry reminders |

---

## 🤖 How Scanning Works

1. **User uploads** a product image via the `/scan-product/` endpoint.
2. **Barcode detection** runs via `pyzbar` + OpenCV — if a barcode is found, product name/brand/category are looked up automatically.
3. **OCR** runs via the OCR.space API to extract all text from the image.
4. **Date parsing** uses multi-format regex patterns to detect expiry and manufacture dates from the OCR output (supports `DD/MM/YYYY`, `MMM YYYY`, `Best Before...`, and many more formats).
5. **Results are returned** to the frontend for user review and confirmation before saving to inventory.

---

## 🔔 Telegram Notifications

To receive expiry alerts on Telegram:

1. Create a bot via [@BotFather](https://t.me/botfather) and copy the token into `.env`.
2. Start a conversation with your bot (send any message).
3. The app auto-polls every 30 seconds and links your Telegram `chat_id` to your account.
4. Every day, the scheduler runs a check and sends alerts for any products expiring within 3 days.

---

## 🍳 AI Recipe Engine

When a product is expiring within 3 days, the `/recipes/` endpoint calls **Groq's LLaMA 3.3 70B** model with a structured prompt that returns:

- 🚨 An urgency-based alert message
- 👨‍🍳 A chef insight on the ingredient
- 🍽️ 3 quick recipes (under 15 minutes) with ingredients
- ♻️ A sustainability tip to minimize waste

---

## 📦 Dependencies

```
fastapi
uvicorn
sqlalchemy
psycopg2-binary
python-jose
passlib[bcrypt]
bcrypt<4.1
pillow
apscheduler
opencv-python
pyzbar
httpx
requests
python-dotenv
```

---

## 🚀 Development Notes

- **CORS** is set to `allow_origins=["*"]` during development — restrict this for production.
- **Database tables** are auto-created on app startup via `Base.metadata.create_all()`.
- **Telegram polling** runs every 30 seconds; the daily expiry check runs every 24 hours.
- The frontend uses **Tailwind CSS** and **Framer Motion** for animations — ensure PostCSS is configured correctly.

---

## 📄 License

This project is open source. Feel free to fork and build upon it.

---

*Built with ❤️ to reduce food waste, one expiry date at a time.*
