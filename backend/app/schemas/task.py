from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, StringConstraints

TaskStatus = Literal["todo", "in_progress", "done"]
Title = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)
]


class TaskInput(BaseModel):
    title: Title
    description: str | None = None
    status: TaskStatus = "todo"
    deadline: date
    assignee_id: int


class StatusInput(BaseModel):
    status: TaskStatus


class AssigneeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str | None
    status: TaskStatus
    deadline: date
    assignee: AssigneeResponse
    created_at: datetime
    updated_at: datetime