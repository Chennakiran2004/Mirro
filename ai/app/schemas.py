from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class ApiModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class Note(ApiModel):
    id: str = Field(min_length=1)
    text: str = Field(min_length=1, max_length=2000)


class ClusterRequest(ApiModel):
    notes: list[Note] = Field(min_length=2)


class Cluster(ApiModel):
    label: str = Field(min_length=1, max_length=60)
    note_ids: list[str] = Field(min_length=1)


class ClusterResponse(ApiModel):
    clusters: list[Cluster]


class DiagramRequest(ApiModel):
    prompt: str = Field(min_length=3, max_length=1000)


class DiagramNode(ApiModel):
    key: str = Field(min_length=1, max_length=40)
    label: str = Field(min_length=1, max_length=60)
    shape: Literal["rect", "ellipse", "rounded", "diamond", "cylinder", "parallelogram", "hexagon", "document"] = "rect"


class DiagramEdge(ApiModel):
    source: str = Field(min_length=1)
    target: str = Field(min_length=1)


class DiagramResponse(ApiModel):
    nodes: list[DiagramNode] = Field(min_length=1)
    edges: list[DiagramEdge] = Field(default_factory=list)


class BoardItem(ApiModel):
    type: str
    text: str = Field(min_length=1, max_length=2000)


class SummaryRequest(ApiModel):
    items: list[BoardItem] = Field(min_length=1)


class SummaryResponse(ApiModel):
    summary: str = Field(min_length=1)
    discussion_points: list[str] = Field(default_factory=list)
    decisions: list[str] = Field(default_factory=list)
    open_questions: list[str] = Field(default_factory=list)
    action_items: list[str] = Field(default_factory=list)
    next_steps: list[str] = Field(default_factory=list)
