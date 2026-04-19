from fastapi import APIRouter
router = APIRouter()

@router.get("/centrality")
def get_centrality(domain: str = "football"):
    return {"domain": domain, "centrality": {}}