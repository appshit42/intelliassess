
import os
import json
from pathlib import Path

import fitz

from openai import OpenAI, APIError

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File
)

from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.api.auth import get_current_user
from app.models.models import StudyDocument, DocumentChunk
from app.services.rag import embed_text, split_text

router = APIRouter(
    prefix="/api/documents",
    tags=["PDF Study Chat"]
)


class ChatRequest(BaseModel):
    question: str


@router.post("/upload")
async def upload_pdf(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    filename = Path(file.filename or "").name

    if not filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are allowed")

    content = await file.read()

    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(413, "PDF must be smaller than 15 MB")

    if not content.startswith(b"%PDF-"):
        raise HTTPException(400, "Invalid PDF file")

    try:
        pdf = fitz.open(stream=content, filetype="pdf")
    except Exception:
        raise HTTPException(400, "Could not read PDF")

    if len(pdf) > 200:
        raise HTTPException(400, "PDF cannot exceed 200 pages")

    document = StudyDocument(
        user_id=user.id,
        filename=filename
    )

    db.add(document)
    db.flush()

    chunks_to_save = []

    for page_index, page in enumerate(pdf):
        page_text = page.get_text("text")

        for chunk in split_text(page_text):
            chunks_to_save.append(
                DocumentChunk(
                    document_id=document.id,
                    user_id=user.id,
                    page_number=page_index + 1,
                    content=chunk,
                    embedding=embed_text(chunk)
                )
            )

    page_count = len(pdf)
    pdf.close()

    if not chunks_to_save:
        db.rollback()
        raise HTTPException(
            400,
            "No readable text found. Scanned PDFs need OCR."
        )

    db.add_all(chunks_to_save)
    db.commit()

    return {
        "success": True,
        "document_id": document.id,
        "filename": filename,
        "pages": page_count,#len(pdf) if not pdf.is_closed else None,
        "chunks": len(chunks_to_save)
    }


@router.get("/")
def list_documents(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    documents = (
        db.query(StudyDocument)
        .filter(StudyDocument.user_id == user.id)
        .order_by(StudyDocument.created_at.desc())
        .all()
    )

    return [
        {
            "id": doc.id,
            "filename": doc.filename,
            "created_at": doc.created_at.isoformat()
        }
        for doc in documents
    ]


@router.post("/{document_id}/chat")
def chat_with_document(
    document_id: int,
    request: ChatRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    question = request.question.strip()

    if not question or len(question) > 2000:
        raise HTTPException(400, "Enter a valid question")

    document = (
        db.query(StudyDocument)
        .filter(
            StudyDocument.id == document_id,
            StudyDocument.user_id == user.id
        )
        .first()
    )

    if not document:
        raise HTTPException(404, "Document not found")

    query_vector = embed_text(question)

    chunks = (
        db.query(DocumentChunk)
        .filter(
            DocumentChunk.document_id == document_id,
            DocumentChunk.user_id == user.id
        )
        .order_by(
            DocumentChunk.embedding.cosine_distance(query_vector)
        )
        .limit(4)
        .all()
    )

    if not chunks:
        return {
            "answer": "No document content is available.",
            "sources": []
        }

    # Extractive baseline: show relevant passages without
    # claiming to generate an AI answer.
    answer = "\n\n".join(
        chunk.content for chunk in chunks
    )

    sources = [
        {
            "filename": document.filename,
            "page": chunk.page_number,
            "excerpt": chunk.content[:300]
        }
        for chunk in chunks
    ]

    return {
        "answer": answer,
        "sources": sources,
        "mode": "local_retrieval"
    }

@router.post("/{document_id}/generate-quiz")
def generate_document_quiz(
    document_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    # Check document ownership
    document = (
        db.query(StudyDocument)
        .filter(
            StudyDocument.id == document_id,
            StudyDocument.user_id == user.id
        )
        .first()
    )

    if not document:
        raise HTTPException(404, "Document not found")

    # Get document chunks in page order
    chunks = (
        db.query(DocumentChunk)
        .filter(
            DocumentChunk.document_id == document_id,
            DocumentChunk.user_id == user.id
        )
        .order_by(DocumentChunk.page_number.asc())
        .limit(100)
        .all()
    )

    if not chunks:
        raise HTTPException(
            400,
            "No readable document content available."
        )

    # Build source context with page numbers
    context_parts = []
    allowed_pages = set()
    remaining = 30000

    for chunk in chunks:
        if remaining <= 0:
            break

        content = (chunk.content or "").strip()

        if not content:
            continue

        content = content[:remaining]
        allowed_pages.add(chunk.page_number)

        context_parts.append(
            f"[Page {chunk.page_number}]\n{content}"
        )

        remaining -= len(content)

    context = "\n\n".join(context_parts)

    if not context.strip():
        raise HTTPException(
            400,
            "No readable text found in document."
        )

    api_key = os.getenv("OPENAI_API_KEY")

    if not api_key:
        raise HTTPException(
            500,
            "OpenAI API key is not configured."
        )

    client = OpenAI(api_key=api_key)

    quiz_schema = {
        "type": "object",
        "properties": {
            "questions": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "question": {
                            "type": "string"
                        },
                        "options": {
                            "type": "object",
                            "properties": {
                                "A": {"type": "string"},
                                "B": {"type": "string"},
                                "C": {"type": "string"},
                                "D": {"type": "string"}
                            },
                            "required": ["A", "B", "C", "D"],
                            "additionalProperties": False
                        },
                        "correct_answer": {
                            "type": "string",
                            "enum": ["A", "B", "C", "D"]
                        },
                        "explanation": {
                            "type": "string"
                        },
                        "source_page": {
                            "type": "integer"
                        }
                    },
                    "required": [
                        "question",
                        "options",
                        "correct_answer",
                        "explanation",
                        "source_page"
                    ],
                    "additionalProperties": False
                }
            }
        },
        "required": ["questions"],
        "additionalProperties": False
    }

    try:
        response = client.responses.create(
            model="gpt-4o-mini",
            instructions=(
                "You are an educational quiz generator. "
                "Use only the supplied document content. "
                "Create exactly 10 useful multiple-choice questions. "
                "Each question must have exactly four options A, B, C, D. "
                "There must be exactly one correct answer. "
                "Avoid duplicate questions. "
                "Do not invent facts. "
                "Use the actual source page number shown in the context. "
                "If the document does not contain enough information "
                "for 10 meaningful questions, do not invent questions."
            ),
            input=(
                "Generate a quiz from this document:\n\n"
                + context
            ),
            text={
                "format": {
                    "type": "json_schema",
                    "name": "document_quiz",
                    "strict": True,
                    "schema": quiz_schema
                }
            },
            max_output_tokens=5000
        )

        if not response.output_text:
            raise HTTPException(
                502,
                "OpenAI returned an empty quiz."
            )

        quiz = json.loads(response.output_text)

        questions = quiz.get("questions", [])

        if len(questions) != 10:
            raise HTTPException(
                502,
                "Could not generate exactly 10 questions. Please try again."
            )

        # Validate source pages against actual document pages
        for question in questions:
            if question["source_page"] not in allowed_pages:
                raise HTTPException(
                    502,
                    "Generated quiz contains an invalid source page."
                )

        return {
            "success": True,
            "document_id": document.id,
            "filename": document.filename,
            "total_questions": len(questions),
            "questions": questions
        }

    except APIError:
        raise HTTPException(
            502,
            "OpenAI quiz generation failed. Please try again."
        )

    except (ValueError, KeyError, TypeError):
        raise HTTPException(
            502,
            "Could not process the generated quiz."
        )
