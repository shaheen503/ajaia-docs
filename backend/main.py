from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker, Session

BASE_DIR = Path(__file__).resolve().parent
engine = create_engine(
    f"sqlite:///{BASE_DIR / 'ajaia.db'}",
    connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

class Base(DeclarativeBase):
    pass

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(200), default="Untitled document")
    content: Mapped[str] = mapped_column(Text, default="")
    owner: Mapped[str] = mapped_column(String(200), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

class Share(Base):
    __tablename__ = "shares"
    id: Mapped[int] = mapped_column(primary_key=True)
    document_id: Mapped[int] = mapped_column(ForeignKey("documents.id", ondelete="CASCADE"))
    email: Mapped[str] = mapped_column(String(200), index=True)
    permission: Mapped[str] = mapped_column(String(20), default="editor")

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Ajaia Docs API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "https://ajaia-docs-beta-rose.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def current_user(x_user: Optional[str] = Header(default="shaheen@example.com")):
    return x_user.strip().lower()

def accessible_document(db: Session, doc_id: int, user: str):
    doc = db.get(Document, doc_id)
    if not doc:
        raise HTTPException(404, "Document not found")
    if doc.owner.lower() != user:
        share = db.query(Share).filter_by(document_id=doc_id, email=user).first()
        if not share:
            raise HTTPException(403, "You do not have access to this document")
    return doc

class DocumentCreate(BaseModel):
    title: str = Field(default="Untitled document", max_length=200)
    content: str = ""

class DocumentUpdate(BaseModel):
    title: Optional[str] = Field(default=None, max_length=200)
    content: Optional[str] = None

class ShareCreate(BaseModel):
    email: str
    permission: str = "editor"

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "Ajaia Docs API"}

@app.get("/api/documents")
def list_documents(db: Session = Depends(get_db), user: str = Depends(current_user)):
    owned = db.query(Document).filter(Document.owner == user).all()
    shared_ids = [s.document_id for s in db.query(Share).filter(Share.email == user).all()]
    shared = db.query(Document).filter(Document.id.in_(shared_ids)).all() if shared_ids else []
    return {
        "owned": [serialize(d, "owned") for d in owned],
        "shared": [serialize(d, "shared") for d in shared]
    }

def serialize(doc, category):
    return {
        "id": doc.id, "title": doc.title, "content": doc.content,
        "owner": doc.owner, "category": category,
        "created_at": doc.created_at.isoformat(),
        "updated_at": doc.updated_at.isoformat()
    }

@app.post("/api/documents")
def create_document(payload: DocumentCreate, db: Session = Depends(get_db), user: str = Depends(current_user)):
    doc = Document(title=payload.title.strip() or "Untitled document", content=payload.content, owner=user)
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return serialize(doc, "owned")

@app.get("/api/documents/{doc_id}")
def get_document(doc_id: int, db: Session = Depends(get_db), user: str = Depends(current_user)):
    doc = accessible_document(db, doc_id, user)
    return serialize(doc, "owned" if doc.owner.lower() == user else "shared")

@app.put("/api/documents/{doc_id}")
def update_document(doc_id: int, payload: DocumentUpdate, db: Session = Depends(get_db), user: str = Depends(current_user)):
    doc = accessible_document(db, doc_id, user)
    share = db.query(Share).filter_by(document_id=doc_id, email=user).first()
    if doc.owner.lower() != user and (not share or share.permission != "editor"):
        raise HTTPException(403, "You have view-only access")
    if payload.title is not None:
        doc.title = payload.title.strip() or "Untitled document"
    if payload.content is not None:
        doc.content = payload.content
    doc.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(doc)
    return serialize(doc, "owned" if doc.owner.lower() == user else "shared")

@app.delete("/api/documents/{doc_id}")
def delete_document(doc_id: int, db: Session = Depends(get_db), user: str = Depends(current_user)):
    doc = db.get(Document, doc_id)
    if not doc:
        raise HTTPException(404, "Document not found")
    if doc.owner.lower() != user:
        raise HTTPException(403, "Only the owner can delete this document")
    db.query(Share).filter_by(document_id=doc_id).delete()
    db.delete(doc)
    db.commit()
    return {"message": "Document deleted"}

@app.post("/api/documents/{doc_id}/share")
def share_document(doc_id: int, payload: ShareCreate, db: Session = Depends(get_db), user: str = Depends(current_user)):
    doc = db.get(Document, doc_id)
    if not doc:
        raise HTTPException(404, "Document not found")
    if doc.owner.lower() != user:
        raise HTTPException(403, "Only the owner can share this document")
    email = payload.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(400, "Enter a valid email address")
    if email == user:
        raise HTTPException(400, "You already own this document")
    if payload.permission not in ("editor", "viewer"):
        raise HTTPException(400, "Permission must be editor or viewer")
    share = db.query(Share).filter_by(document_id=doc_id, email=email).first()
    if share:
        share.permission = payload.permission
    else:
        db.add(Share(document_id=doc_id, email=email, permission=payload.permission))
    db.commit()
    return {"message": "Document shared", "email": email, "permission": payload.permission}

@app.get("/api/documents/{doc_id}/shares")
def list_shares(doc_id: int, db: Session = Depends(get_db), user: str = Depends(current_user)):
    doc = db.get(Document, doc_id)
    if not doc:
        raise HTTPException(404, "Document not found")
    if doc.owner.lower() != user:
        raise HTTPException(403, "Only the owner can view sharing settings")
    return [{"email": s.email, "permission": s.permission} for s in db.query(Share).filter_by(document_id=doc_id).all()]

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...), db: Session = Depends(get_db), user: str = Depends(current_user)):
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in (".txt", ".md"):
        raise HTTPException(400, "Only .txt and .md files are supported")
    raw = await file.read(1_000_001)
    if len(raw) > 1_000_000:
        raise HTTPException(413, "File must be smaller than 1 MB")
    try:
        content = raw.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(400, "File must use UTF-8 encoding")
    doc = Document(title=Path(file.filename).stem[:200] or "Imported document", content=content, owner=user)
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return serialize(doc, "owned")
