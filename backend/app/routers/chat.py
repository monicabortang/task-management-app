import logging

import httpx
from fastapi import APIRouter, Depends, HTTPException
from google.genai.errors import APIError
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.dependencies import get_current_user
from app.schemas.chat import ChatRequest, ChatResponse
from app.services import chat as chat_service

logger = logging.getLogger("uvicorn.error")

router = APIRouter(
    prefix="/chat", tags=["Chat"], dependencies=[Depends(get_current_user)]
)


@router.post("", response_model=ChatResponse)
def ask(data: ChatRequest, db: Session = Depends(get_db)):
    if not settings.gemini_api_key:
        raise HTTPException(
            status_code=503, detail="Chatbot belum aktif: GEMINI_API_KEY belum diisi"
        )
    try:
        return {"answer": chat_service.ask(db, data.message)}
    except (APIError, httpx.HTTPError) as err:
        logger.error("Gemini gagal: %s", err)
        raise HTTPException(
            status_code=502, detail="Layanan AI sedang bermasalah, coba lagi nanti"
        ) from err
