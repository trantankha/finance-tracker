# FinTrace - Advanced Personal Finance Tracker

**FinTrace** is a modern, full-stack personal finance application designed to help users track expenses, manage budgets, analyze spending habits, and plan their financial future with AI-powered insights. Built with performance, scalability, and user experience in mind.

![FinTrace Dashboard](./docs/media/dashboard-preview.png)

## 🚀 Key Features

### 📊 **Intelligent Dashboard**
- **Real-time Overview**: Instant view of your Income vs Expenses, Recent Transactions, and Total Net Worth.
- **Visual Charts**: Interactive graphs showing monthly spending trends and category breakdowns.
- **Quick Actions**: Add transactions or scan receipts directly from the dashboard.

### 💰 **Accounts & Asset Management**
- **Unified Account System**: Manage divers financial accounts including:
    - **Cash**: Petty cash tracking.
    - **Bank Accounts**: Checking and savings accounts.
    - **Credit Cards**: Track balances and payments.
    - **Investments**: Monitor portfolio value.
- **Atomic Transfers**: Seamlessly move funds between accounts with guaranteed consistency.
- **Net Worth Tracking**: Automatic calculation of your financial health (Assets - Liabilities).

### 📈 **Advanced Analytics**
- **Cash Flow Visualization**: Interactive **Sankey Diagrams** to trace the flow of money from income sources to expenses and savings.
- **Burn Rate Analysis**: Monitor your daily cumulative spending against your monthly income/budget.
- **Trend Insights**: Month-over-Month comparison to identify spending spikes.
- **Category Deep Dive**: Detailed breakdown of where your money goes.

### 📝 **Smart Transaction Management**
- **Comprehensive Logging**: Track income, expenses, and transfers with ease.
- **OCR Receipt Scanning**: Upload receipts to automatically extract date, merchant, and amount using AI.
- **Filtering & Search**: Advanced filters by date range, category, type, and wallet.
- **Export Data**: Download your transaction history for external analysis in CSV/Excel.

### 🎯 **Budgeting & Goals**
- **Smart Budgets**: Set monthly limits for specific categories (e.g., Food, Transportation).
- **Visual Progress**: Tracking bars show how close you are to your limits.
- **Alerts**: (Upcoming) Get notified when you're approaching your budget cap.

### 🤖 **AI Financial Advisor**
- **Personalized Insights**: Ask questions about your finances (e.g., "How much did I spend on coffee last month?").
- **Actionable Advice**: Get AI-driven suggestions to optimize your saving and spending.
- **Smart Categorization**: Automatic categorization of transactions based on merchant names.

### 🎮 **Gamification**
- **Financial Wellness Score**: Track your progress with a dynamic score.
- **Achievements & Badges**: Earn rewards for good financial habits (e.g., "Savings Streak").
- **Levels & XP**: Stay motivated by leveling up your financial journey.

---

## 🛠 Tech Stack

### **Frontend**
- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Language**: TypeScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com/), [Shadcn UI](https://ui.shadcn.com/)
- **State Management**: Zustand, TanStack Query (React Query)
- **Visualization**: [Recharts](https://recharts.org/), [Nivo](https://nivo.rocks/) (Sankey diagrams)
- **Forms**: React Hook Form, Zod
- **Icons**: Lucide React

### **Backend**
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.11)
- **Database**: PostgreSQL 16
- **ORM**: SQLAlchemy (Async)
- **Migrations**: Alembic
- **Authentication**: JWT (JSON Web Tokens), OAuth2
- **AI Integration**: Google Gemini API (Visual & Text)
- **Dependency Management**: Pip, Virtualenv

### **DevOps & Infrastructure**
- **Containerization**: Docker & Docker Compose (Multi-stage builds)
- **Environment**: `.env` configuration management
- **Testing**: Pytest

---

## 📦 Installation & Setup

### Prerequisites
- **Docker** & **Docker Compose** (Recommended)
- **Node.js 18+** (For local frontend development)
- **Python 3.10+** (For local backend development)

### 🐳 Using Docker (Recommended)

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/finance-tracker-project.git
    cd finance-tracker-project
    ```

2.  **Setup Environment Variables**
    Copy the example env file. The default settings work out-of-the-box for Docker.
    ```bash
    cp .env.docker.example .env
    ```
    *Note: Update `GEMINI_API_KEY` in `.env` if you want to use AI features.*

3.  **Run the Application**
    Build and start the containers:
    ```bash
    docker-compose up -d --build
    ```

4.  **Seed Demo Data (Optional)**
    Populate the database with realistic sample data (Users, Wallets, Transactions, Budgets):
    ```bash
    docker-compose exec backend python seed.py
    ```
    *Demo User Credentials:*
    - **Email**: `demo@fintrack.com`
    - **Password**: `demo123`

5.  **Access the App**
    - **Frontend**: [http://localhost:3000](http://localhost:3000)
    - **Backend API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
    - **Database**: `localhost:5432`

### 🔧 Local Development Service

If you prefer running services locally without Docker:

#### 1. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup Environment
# Ensure your local PostgreSQL is running and update .env with correct DB credentials
cp .env.example .env

# Run Migrations
alembic upgrade head

# Start Server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start Dev Server
npm run dev
```

---

## 📂 Project Structure

```
finance-tracker-project/
├── backend/                # FastAPI Application
│   ├── app/
│   │   ├── modules/        # Feature-based modules
│   │   │   ├── auth/       # Authentication & Users
│   │   │   ├── wallets/    # Accounts & Asset Management
│   │   │   ├── transactions/# Transaction logic
│   │   │   ├── budgets/    # Budgeting system
│   │   │   ├── analytics/  # Charts & Data Aggregation
│   │   │   └── ai/         # Gemini Integration & OCR
│   │   ├── core/           # Core config (DB, Security, Config)
│   │   └── main.py         # App Entry point
│   ├── alembic/            # Database migrations
│   ├── tests/              # Pytest suites
│   ├── Dockerfile          # Backend container config
│   ├── requirements.txt    # Python dependencies
│   └── seed.py             # Data seeding script
│
├── frontend/               # Next.js Application
│   ├── src/
│   │   ├── app/            # App Router pages (Dashboard, Wallets, etc.)
│   │   ├── features/       # Feature-specific components, hooks, stores
│   │   ├── components/     # Shared UI components (ui/, blocks/)
│   │   ├── lib/            # Utilities (api client, formatters)
│   │   └── types/          # TypeScript definitions
│   ├── public/             # Static assets
│   └── Dockerfile          # Frontend container config
│
└── docker-compose.yml      # Orchestration for Frontend, Backend, and DB
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1.  Fork the repository
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
