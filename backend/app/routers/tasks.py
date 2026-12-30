from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Task, User
from app.schemas.task import StatusInput, TaskInput, TaskResponse, TaskStatus
from app.services import tasks as task_service

router = APIRouter(
    prefix="/tasks", tags=["Tasks"], dependencies=[Depends(get_current_user)]
)


def get_task_or_404(task_id: int, db: Session = Depends(get_db)) -> Task:
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task tidak ditemukan")
    return task


def check_assignee(db: Session, assignee_id: int) -> None:
    if db.get(User, assignee_id) is None:
        raise HTTPException(status_code=422, detail="Assignee tidak ditemukan")


@router.get("", response_model=list[TaskResponse])
def list_tasks(
    status: TaskStatus | None = None,
    assignee_id: int | None = None,
    db: Session = Depends(get_db),
):
    return task_service.list_tasks(db, status, assignee_id)


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(task: Task = Depends(get_task_or_404)):
    return task


@router.post("", response_model=TaskResponse, status_code=201)
def create_task(data: TaskInput, db: Session = Depends(get_db)):
    check_assignee(db, data.assignee_id)
    return task_service.create_task(db, data)


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    data: TaskInput,
    task: Task = Depends(get_task_or_404),
    db: Session = Depends(get_db),
):
    check_assignee(db, data.assignee_id)
    return task_service.update_task(db, task, data)


@router.patch("/{task_id}/status", response_model=TaskResponse)
def update_status(
    data: StatusInput,
    task: Task = Depends(get_task_or_404),
    db: Session = Depends(get_db),
):
    return task_service.update_status(db, task, data.status)


@router.delete("/{task_id}", status_code=204)
def delete_task(
    task: Task = Depends(get_task_or_404), db: Session = Depends(get_db)
):
    task_service.delete_task(db, task)