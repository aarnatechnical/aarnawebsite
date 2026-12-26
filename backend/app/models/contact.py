from sqlalchemy import Column, Integer, String, Text, Boolean
from app.database import Base
from datetime import datetime, timezone


class ContactMessage(Base):
    __tablename__ = "contact_message"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    email = Column(String(150), nullable=False)
    subject = Column(String(255), nullable=False, default="Website Inquiry")
    message = Column(Text, nullable=False)
    source = Column(String(50), nullable=False, default="contact")
    is_read = Column(Boolean, nullable=False, default=False)
    created_at = Column(
        String(64),
        nullable=False,
        default=lambda: datetime.now(timezone.utc).isoformat(),
    )
