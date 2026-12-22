from fastapi import APIRouter, Depends, HTTPException, status

from app.config import Settings, get_settings
from app.providers.base import AiProvider, ProviderError
from app.providers.factory import get_provider
from app.schemas import (
    ClusterRequest,
    ClusterResponse,
    DiagramRequest,
    DiagramResponse,
    SummaryRequest,
    SummaryResponse,
)
from app.security import require_internal_key
from app.services.clustering import cluster_notes
from app.services.diagram import build_diagram
from app.services.summary import summarize_board

router = APIRouter(prefix="/ai", dependencies=[Depends(require_internal_key)])


def _provider_failure(error: ProviderError) -> HTTPException:
    return HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(error))


@router.post("/cluster", response_model=ClusterResponse, response_model_by_alias=True)
async def cluster(
    request: ClusterRequest,
    provider: AiProvider = Depends(get_provider),
    settings: Settings = Depends(get_settings),
) -> ClusterResponse:
    if len(request.notes) > settings.max_notes:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Too many notes")

    try:
        clusters = await cluster_notes(request.notes, provider, settings.cluster_distance_threshold)
    except ProviderError as error:
        raise _provider_failure(error) from error

    return ClusterResponse(clusters=clusters)


@router.post("/diagram", response_model=DiagramResponse, response_model_by_alias=True)
async def diagram(
    request: DiagramRequest,
    provider: AiProvider = Depends(get_provider),
    settings: Settings = Depends(get_settings),
) -> DiagramResponse:
    try:
        return await build_diagram(request.prompt, provider, settings.max_diagram_nodes)
    except ProviderError as error:
        raise _provider_failure(error) from error


@router.post("/summarize", response_model=SummaryResponse, response_model_by_alias=True)
async def summarize(
    request: SummaryRequest,
    provider: AiProvider = Depends(get_provider),
    settings: Settings = Depends(get_settings),
) -> SummaryResponse:
    try:
        return await summarize_board(request.items, provider, settings.max_summary_lines)
    except ProviderError as error:
        raise _provider_failure(error) from error
