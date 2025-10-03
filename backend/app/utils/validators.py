"""
驗證工具
"""

import re
from typing import List
from fastapi import UploadFile, HTTPException

from app.core.config import settings


def validate_email(email: str) -> bool:
    """
    驗證電子郵件格式

    Args:
        email: 電子郵件地址

    Returns:
        是否有效
    """
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email))


def validate_image_file(file: UploadFile) -> bool:
    """
    驗證圖片文件

    Args:
        file: 上傳的文件

    Returns:
        是否有效

    Raises:
        HTTPException: 驗證失敗時拋出
    """
    # 檢查文件名
    if not file.filename:
        raise HTTPException(status_code=400, detail="文件名不能為空")

    # 檢查文件大小
    if hasattr(file, 'size') and file.size:
        max_size = settings.MAX_FILE_SIZE_MB * 1024 * 1024
        if file.size > max_size:
            raise HTTPException(
                status_code=413,
                detail=f"文件過大，最大允許 {settings.MAX_FILE_SIZE_MB}MB"
            )

    # 檢查文件擴展名
    allowed_extensions = settings.ALLOWED_IMAGE_TYPES
    file_ext = file.filename.lower().split('.')[-1]

    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"不支援的文件格式，支援格式: {', '.join(allowed_extensions)}"
        )

    # 檢查 MIME 類型（更寬鬆：允許 image/* 或 octet-stream，真正驗證交由後續 magic/PIL）
    if file.content_type and not (
        file.content_type.startswith('image/') or file.content_type in ('application/octet-stream', 'binary/octet-stream')
    ):
        raise HTTPException(
            status_code=400,
            detail=f"文件類型不正確，收到 {file.content_type}，請上傳圖片文件"
        )

    return True


def validate_birth_date(birth_date: str) -> bool:
    """
    驗證出生日期格式

    Args:
        birth_date: 出生日期字符串 (YYYY-MM-DD)

    Returns:
        是否有效

    Raises:
        HTTPException: 驗證失敗時拋出
    """
    # 檢查格式
    pattern = r'^\d{4}-\d{2}-\d{2}$'
    if not re.match(pattern, birth_date):
        raise HTTPException(
            status_code=400,
            detail="出生日期格式錯誤，請使用 YYYY-MM-DD 格式"
        )

    # 解析日期組件
    try:
        year, month, day = map(int, birth_date.split('-'))
    except ValueError:
        raise HTTPException(status_code=400, detail="出生日期格式錯誤")

    # 驗證年份
    if year < 1900 or year > 2024:
        raise HTTPException(status_code=400, detail="出生年份必須在 1900-2024 之間")

    # 驗證月份
    if month < 1 or month > 12:
        raise HTTPException(status_code=400, detail="出生月份必須在 1-12 之間")

    # 驗證日期
    if day < 1 or day > 31:
        raise HTTPException(status_code=400, detail="出生日期必須在 1-31 之間")

    # 進階日期驗證
    import calendar
    try:
        max_day = calendar.monthrange(year, month)[1]
        if day > max_day:
            raise HTTPException(
                status_code=400,
                detail=f"{year}年{month}月最多只有{max_day}天"
            )
    except Exception:
        raise HTTPException(status_code=400, detail="無效的日期組合")

    return True


def sanitize_input(text: str, max_length: int = 1000) -> str:
    """
    清理用戶輸入

    Args:
        text: 輸入文本
        max_length: 最大長度

    Returns:
        清理後的文本
    """
    if not text:
        return ""

    # 移除前後空白
    text = text.strip()

    # 限制長度
    if len(text) > max_length:
        text = text[:max_length]

    # 移除潛在的危險字符
    dangerous_chars = ['<', '>', '"', "'", '&', '\0', '\r']
    for char in dangerous_chars:
        text = text.replace(char, '')

    return text


def validate_question(question: str) -> bool:
    """
    驗證占卜問題

    Args:
        question: 問題文本

    Returns:
        是否有效

    Raises:
        HTTPException: 驗證失敗時拋出
    """
    if not question or len(question.strip()) < 5:
        raise HTTPException(status_code=400, detail="問題長度至少需要 5 個字元")

    if len(question) > 200:
        raise HTTPException(status_code=400, detail="問題長度不能超過 200 個字元")

    # 檢查敏感內容
    sensitive_keywords = [
        "死亡", "自殺", "犯罪", "詛咒", "殺害", "傷害",
        "暴力", "恐怖", "毒品", "賭博"
    ]

    question_lower = question.lower()
    for keyword in sensitive_keywords:
        if keyword in question_lower:
            raise HTTPException(
                status_code=400,
                detail="問題包含不適當內容，請重新表述您的問題"
            )

    return True


def validate_pagination(page: int = 1, per_page: int = 20) -> tuple:
    """
    驗證分頁參數

    Args:
        page: 頁碼
        per_page: 每頁數量

    Returns:
        驗證後的分頁參數

    Raises:
        HTTPException: 驗證失敗時拋出
    """
    if page < 1:
        raise HTTPException(status_code=400, detail="頁碼必須大於 0")

    if per_page < 1:
        raise HTTPException(status_code=400, detail="每頁數量必須大於 0")

    if per_page > 100:
        raise HTTPException(status_code=400, detail="每頁數量不能超過 100")

    return page, per_page