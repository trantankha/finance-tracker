from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.core.config import settings
from app.modules.auth.router import router as auth_router
from app.modules.users.router import router as users_router
from app.modules.categories.router import router as categories_router
from app.modules.transactions.router import router as transactions_router
from app.modules.analytics.router import router as analytics_router
from app.modules.budgets.router import router as budgets_router
from app.modules.ocr.router import router as ocr_router
from app.modules.ai_advisor.router import router as advisor_router
from app.modules.gamification.router import router as gamification_router
from app.modules.reports.router import router as reports_router
from app.modules.wallets.router import router as wallets_router
from app.modules.reports.scheduler import setup_scheduler, shutdown_scheduler
from fastapi.middleware.cors import CORSMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    setup_scheduler()
    yield
    # Shutdown
    shutdown_scheduler()


app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])
app.include_router(users_router, prefix=f"{settings.API_V1_STR}/users", tags=["users"])
app.include_router(categories_router, prefix=f"{settings.API_V1_STR}/categories", tags=["categories"])
app.include_router(transactions_router, prefix=f"{settings.API_V1_STR}/transactions", tags=["transactions"])
app.include_router(analytics_router, prefix=f"{settings.API_V1_STR}/analytics", tags=["analytics"])
app.include_router(budgets_router, prefix=f"{settings.API_V1_STR}/budgets", tags=["budgets"])
app.include_router(ocr_router, prefix=f"{settings.API_V1_STR}/ocr", tags=["ocr"])
app.include_router(advisor_router, prefix=f"{settings.API_V1_STR}/advisor", tags=["advisor"])
app.include_router(gamification_router, prefix=f"{settings.API_V1_STR}/gamification", tags=["gamification"])
app.include_router(reports_router, prefix=f"{settings.API_V1_STR}/reports", tags=["reports"])
app.include_router(wallets_router, prefix=f"{settings.API_V1_STR}/wallets", tags=["wallets"])

@app.get("/")
def root():
    return {"message": "Hello World"}

