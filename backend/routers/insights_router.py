from fastapi import APIRouter
router = APIRouter()

@router.get("/insights")
def get_insights(domain: str = "football"):
    return {"domain": domain, "insights": []}