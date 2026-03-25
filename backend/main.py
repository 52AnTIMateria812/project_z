from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import models
from database import engine

from routers import users, groups, attendance

# Создание таблиц базы данных
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="API Внутренней Системы Посещаемости",
    description="API для учета посещаемости. Преподаватели отмечают студентов, система отслеживает и генерирует отчеты.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(groups.router)
app.include_router(attendance.router)

@app.get("/")
def read_root():
    return {"message": "Добро пожаловать в API Внутренней Системы Посещаемости. Перейдите на /docs для документации Swagger UI."}
