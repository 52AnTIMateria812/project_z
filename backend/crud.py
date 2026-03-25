from sqlalchemy.orm import Session
import models, schemas
import datetime

def get_group(db: Session, group_id: int):
    return db.query(models.Group).filter(models.Group.id == group_id).first()

def get_groups(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Group).offset(skip).limit(limit).all()

def create_group(db: Session, group: schemas.GroupCreate):
    db_group = models.Group(name=group.name)
    db.add(db_group)
    db.commit()
    db.refresh(db_group)
    return db_group

def get_users(db: Session, skip: int = 0, limit: int = 100, role: str = None, group_id: int = None):
    query = db.query(models.User)
    if role:
        query = query.filter(models.User.role == role)
    if group_id:
        query = query.filter(models.User.group_id == group_id)
    return query.offset(skip).limit(limit).all()

def create_user(db: Session, user: schemas.UserCreate):
    db_user = models.User(**user.model_dump())
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def mark_attendance(db: Session, attendance: schemas.AttendanceCreate):
    # Проверка, существует ли уже отметка посещаемости для этого студента на эту дату
    db_attendance = db.query(models.Attendance).filter(
        models.Attendance.student_id == attendance.student_id,
        models.Attendance.date == attendance.date
    ).first()
    
    if db_attendance:
        db_attendance.is_present = attendance.is_present
    else:
        db_attendance = models.Attendance(**attendance.model_dump())
        db.add(db_attendance)
        
    db.commit()
    db.refresh(db_attendance)
    return db_attendance

def get_attendance_history(db: Session, student_id: int = None, group_id: int = None, date: datetime.date = None):
    query = db.query(models.Attendance).join(models.User)
    
    if student_id:
        query = query.filter(models.Attendance.student_id == student_id)
    if group_id:
        query = query.filter(models.User.group_id == group_id)
    if date:
        query = query.filter(models.Attendance.date == date)
        
    return query.all()

def get_attendance_report(db: Session, group_id: int = None):
    users_query = db.query(models.User).filter(models.User.role == "student")
    if group_id:
        users_query = users_query.filter(models.User.group_id == group_id)
        
    users = users_query.all()
    report = []
    
    for user in users:
        attendances = db.query(models.Attendance).filter(models.Attendance.student_id == user.id).all()
        total_classes = len(attendances)
        attended_classes = sum(1 for a in attendances if a.is_present)
        percentage = (attended_classes / total_classes * 100) if total_classes > 0 else 0.0
        
        report.append(schemas.AttendanceReport(
            student_id=user.id,
            student_name=user.name,
            total_classes=total_classes,
            attended_classes=attended_classes,
            attendance_percentage=round(percentage, 2)
        ))
        
    return report
