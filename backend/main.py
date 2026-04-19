from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import graph_router, analytics_router, simulation_router, insights_router

app = FastAPI(title="Network Intelligence Explorer", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(graph_router.router, prefix="/api")
app.include_router(analytics_router.router, prefix="/api")
app.include_router(simulation_router.router, prefix="/api")
app.include_router(insights_router.router, prefix="/api")

@app.get("/")
def root():
    return {"status": "ok", "message": "Network Intelligence Explorer API is running"}