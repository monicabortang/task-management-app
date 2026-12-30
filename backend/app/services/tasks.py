from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import Task
from app.schemas.task import TaskInput


def list_tasks(
    db: Session, status: str | None = None, assignee_id: int | None = None
):
    query = (
        select(Task)
        .options(joinedload(Task.assignee))
        .order_by(Task.deadline, Task.id)
    )
    if status is not None:
        query = query.where(Task.status == status)
    if assignee_id is not None:
        query = query.where(Task.assignee_id == assignee_id)
    return db.scalars(query).all()


def create_task(db: Session, data: TaskInput) -> Task:
    task = Task(**data.model_dump())
    db.add(task)
    db.commit()
    return task


def update_task(db: Session, task: Task, data: TaskInput) -> Task:
    for field, value in data.model_dump().items():
        setattr(task, field, value)
    db.commit()
    return task


def update_status(db: Session, task: Task, status: str) -> Task:
    task.status = status
    db.commit()
    return task


def delete_task(db: Session, task: Task) -> None:
    db.delete(task)
    db.commit()