import json
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import get_current_user, get_db
from app.models import Save, User, now

router = APIRouter()

MAX_BYTES = 256 * 1024


def iso(moment: datetime) -> str:
    """SQLite gives back naive times; every time here is UTC."""
    return (moment if moment.tzinfo else moment.replace(tzinfo=timezone.utc)).isoformat()


@router.get("/save")
async def get_save(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    save = await db.get(Save, user.id)
    if not save:
        raise HTTPException(404, "no_save")
    return {"save": save.data, "updated_at": iso(save.updated_at)}


@router.put("/save")
async def put_save(request: Request, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    declared = request.headers.get("content-length")
    if declared and declared.isdigit() and int(declared) > MAX_BYTES:
        raise HTTPException(413, "too_large")
    body = await request.body()
    if len(body) > MAX_BYTES:
        raise HTTPException(413, "too_large")
    try:
        data = json.loads(body)
    except ValueError:
        raise HTTPException(422, "invalid")
    if not isinstance(data, dict):
        raise HTTPException(422, "invalid")

    # Each device says which version it last saw, so an old tab cannot overwrite newer progress.
    save = await db.get(Save, user.id)
    if save and request.headers.get("x-save-base") != iso(save.updated_at):
        raise HTTPException(409, "conflict")
    if save:
        save.data, save.updated_at = data, now()
    else:
        save = Save(user_id=user.id, data=data, updated_at=now())
        db.add(save)
    await db.commit()
    return {"updated_at": iso(save.updated_at)}
