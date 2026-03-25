from pydantic import BaseModel
from typing import List, Optional
import datetime

class GroupBase(BaseModel):
    name: str

class GroupCreate(GroupBase):
    pass

class Group(GroupBase):
    id: int

    class Config:
        from_attributes = True

class UserBase(BaseModel):
    name: str
    role: str = "student"
    group_id: Optional[int] = None

class UserCreate(UserBase):
    pass

class User(UserBase):
    id: int

    class Config:
        from_attributes = True

class AttendanceBase(BaseModel):
    student_id: int
    date: datetime.date
    is_present: bool

class AttendanceCreate(AttendanceBase):
    pass

class Attendance(AttendanceBase):
    id: int

    class Config:
        from_attributes = True

class AttendanceReport(BaseModel):
    student_id: int
    student_name: str
    total_classes: int
    attended_classes: int
    attendance_percentage: float
