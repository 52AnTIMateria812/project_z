from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
import datetime
import crud, models, schemas
from database import get_db

router = APIRouter(
    prefix="/attendance",
    tags=["attendance"],
)

@router.post("/", response_model=schemas.Attendance)
def mark_attendance(attendance: schemas.AttendanceCreate, db: Session = Depends(get_db)):
    """Преподаватель отмечает присутствие/отсутствие студента"""
    return crud.mark_attendance(db=db, attendance=attendance)

@router.get("/history", response_model=List[schemas.Attendance])
def get_attendance_history(
    student_id: Optional[int] = None, 
    group_id: Optional[int] = None, 
    date: Optional[datetime.date] = None,
    db: Session = Depends(get_db)
):
    """Просмотр истории отметок посещаемости"""
    return crud.get_attendance_history(db, student_id=student_id, group_id=group_id, date=date)

@router.get("/report", response_model=List[schemas.AttendanceReport])
def get_attendance_report(group_id: Optional[int] = None, db: Session = Depends(get_db)):
    """Система автоматически вычисляет пропуски и генерирует отчеты"""
    return crud.get_attendance_report(db, group_id=group_id)
