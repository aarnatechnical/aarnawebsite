from sqlalchemy import Column, Integer, String, Text, BigInteger
from app.database import Base
import time


class IshanyaTeam(Base):
    __tablename__ = "ishanya_team"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(String(80), index=True, nullable=False, default="ishanya")
    event_title = Column(String(160), nullable=True)
    event_date = Column(String(120), nullable=True)
    event_time = Column(String(120), nullable=True)
    event_venue = Column(String(200), nullable=True)
    whatsapp_link = Column(String(300), nullable=True)
    team_size = Column(Integer, nullable=False, default=3)

    registration_id = Column(String(24), unique=True, index=True, nullable=False)
    team_name = Column(String(150), index=True, nullable=False)
    leader_name = Column(String(150), nullable=False)
    leader_roll_no = Column(String(50), nullable=True)
    leader_dept = Column(String(100), nullable=True)
    leader_sec = Column(String(20), nullable=True)
    leader_year = Column(String(10), nullable=True)
    leader_email = Column(String(150), nullable=False)
    leader_phone = Column(String(20), nullable=False)
    amount = Column(Integer, default=0, nullable=False)
    utr_number = Column(String(100), index=True, nullable=True)
    payment_screenshot = Column(Text, nullable=True)
    status = Column(String(20), nullable=False, default="pending")  # 'pending' | 'accepted' | 'rejected' | 'deleted'
    admin_notes = Column(Text, nullable=True)
    created_at = Column(BigInteger, default=lambda: int(time.time() * 1000), nullable=False)
    updated_at = Column(
        BigInteger,
        default=lambda: int(time.time() * 1000),
        onupdate=lambda: int(time.time() * 1000),
        nullable=False,
    )


class IshanyaMember(Base):
    __tablename__ = "ishanya_member"

    id = Column(Integer, primary_key=True, index=True)
    team_id = Column(Integer, index=True, nullable=False)
    name = Column(String(150), nullable=False)
    roll_no = Column(String(50), nullable=True)
    department = Column(String(100), nullable=True)
    section = Column(String(20), nullable=True)
    year = Column(String(10), nullable=True)
    email = Column(String(150), nullable=True)
    phone = Column(String(20), nullable=False)
    created_at = Column(BigInteger, default=lambda: int(time.time() * 1000), nullable=False)
