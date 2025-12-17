from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import Optional
from supabase import create_client, Client
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI(title="Employee Management API")

# CORS middleware for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Supabase client
supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_ANON_KEY")

if not supabase_url or not supabase_key:
    raise ValueError("Missing SUPABASE_URL or SUPABASE_ANON_KEY environment variables")

supabase: Client = create_client(supabase_url, supabase_key)


# Pydantic models
class EmployeeCreate(BaseModel):
    name: str
    email: EmailStr
    department: str
    position: str


class EmployeeUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    department: Optional[str] = None
    position: Optional[str] = None


class Employee(BaseModel):
    id: str
    name: str
    email: str
    department: str
    position: str
    created_at: Optional[str] = None


# Routes
@app.get("/")
def root():
    return {"message": "Employee Management API", "status": "running"}


@app.get("/employees", response_model=list[Employee])
def get_employees():
    """Get all employees"""
    response = supabase.table("test_employees").select("*").order("created_at", desc=True).execute()
    return response.data


@app.get("/employees/{employee_id}", response_model=Employee)
def get_employee(employee_id: str):
    """Get a single employee by ID"""
    response = supabase.table("test_employees").select("*").eq("id", employee_id).execute()
    
    if not response.data:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    return response.data[0]


@app.post("/employees", response_model=Employee, status_code=201)
def create_employee(employee: EmployeeCreate):
    """Create a new employee"""
    response = supabase.table("test_employees").insert(employee.model_dump()).execute()
    
    if not response.data:
        raise HTTPException(status_code=400, detail="Failed to create employee")
    
    return response.data[0]


@app.put("/employees/{employee_id}", response_model=Employee)
def update_employee(employee_id: str, employee: EmployeeUpdate):
    """Update an existing employee"""
    # Filter out None values
    update_data = {k: v for k, v in employee.model_dump().items() if v is not None}
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    response = supabase.table("test_employees").update(update_data).eq("id", employee_id).execute()
    
    if not response.data:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    return response.data[0]


@app.delete("/employees/{employee_id}")
def delete_employee(employee_id: str):
    """Delete an employee"""
    response = supabase.table("test_employees").delete().eq("id", employee_id).execute()
    
    if not response.data:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    return {"message": "Employee deleted successfully", "id": employee_id}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

