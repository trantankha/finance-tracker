from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core import database, deps
from app.modules.categories import models, schemas
from app.modules.users import models as user_models

router = APIRouter()

@router.get("/", response_model=List[schemas.CategoryResponse])
async def read_categories(
    db: AsyncSession = Depends(database.get_db),
    current_user: user_models.User = Depends(deps.get_current_active_user),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Retrieve categories.
    """
    query = select(models.Category).where(
        (models.Category.user_id == current_user.id) | (models.Category.user_id == None)
    ).offset(skip).limit(limit)
    result = await db.execute(query)
    categories = result.scalars().all()
    return categories

@router.post("/", response_model=schemas.CategoryResponse)
async def create_category(
    *,
    db: AsyncSession = Depends(database.get_db),
    category_in: schemas.CategoryCreate,
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Create new category.
    """
    category = models.Category(
        name=category_in.name,
        type=category_in.type,
        user_id=current_user.id,
        icon=category_in.icon,
        color=category_in.color,
        is_system_default=False
    )
    db.add(category)
    await db.commit()
    await db.refresh(category)
    return category

@router.put("/{category_id}", response_model=schemas.CategoryResponse)
async def update_category(
    *,
    db: AsyncSession = Depends(database.get_db),
    category_id: str,
    category_in: schemas.CategoryUpdate,
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Update a category.
    """
    result = await db.execute(select(models.Category).where(models.Category.id == category_id))
    category = result.scalars().first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    if category.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    
    update_data = category_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)
    
    db.add(category)
    await db.commit()
    await db.refresh(category)
    return category

@router.delete("/{category_id}", response_model=schemas.CategoryResponse)
async def delete_category(
    *,
    db: AsyncSession = Depends(database.get_db),
    category_id: str,
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Delete a category.
    """
    result = await db.execute(select(models.Category).where(models.Category.id == category_id))
    category = result.scalars().first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    if category.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    
    await db.delete(category)
    await db.commit()
    return category
