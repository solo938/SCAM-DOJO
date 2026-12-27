from fastapi import APIRouter

from ..dojo.engine import languages, scenarios
from ..dojo.levels import LEVELS
from ..schemas import Catalog, Language, LevelSummary, ScenarioSummary

router = APIRouter()


@router.get("/scenarios", response_model=Catalog)
def list_scenarios() -> Catalog:
    return Catalog(
        scenarios=[
            ScenarioSummary(
                id=s["id"],
                title=s["title"],
                category=s["category"],
                description=s["description"],
            )
            for s in scenarios().values()
        ],
        languages=[Language(code=c, name=v["name"]) for c, v in languages().items()],
        levels=[
            LevelSummary(
                id=level.id,
                name=level.name,
                description=level.description,
                max_turns=level.max_turns,
            )
            for level in LEVELS.values()
        ],
    )
