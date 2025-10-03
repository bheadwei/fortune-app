"""
圖片處理工具
"""

from PIL import Image
import io
import magic
from typing import Tuple, Optional, Dict, Any
from fastapi import HTTPException

from app.core.config import settings


class ImageProcessor:
    """圖片處理工具類"""

    def __init__(self):
        self.allowed_types = settings.ALLOWED_IMAGE_TYPES
        self.max_size_mb = settings.MAX_FILE_SIZE_MB
        self.max_dimension = 2048  # 最大邊長
        self.output_quality = 85  # 輸出品質

    def validate_image(self, image_data: bytes, filename: Optional[str] = None) -> bool:
        """
        驗證圖片文件

        Args:
            image_data: 圖片二進制數據
            filename: 文件名

        Returns:
            是否有效

        Raises:
            HTTPException: 驗證失敗時拋出異常
        """
        # 檢查文件大小
        size_mb = len(image_data) / (1024 * 1024)
        if size_mb > self.max_size_mb:
            raise HTTPException(
                status_code=413,
                detail=f"圖片文件過大，最大允許 {self.max_size_mb}MB"
            )

        # 檢查文件類型
        try:
            mime = magic.from_buffer(image_data, mime=True)
            if not self._is_valid_image_type(mime):
                raise HTTPException(
                    status_code=400,
                    detail=f"不支援的圖片格式，支援格式: {', '.join(self.allowed_types)}"
                )
        except Exception:
            # 如果 magic 檢查失敗，嘗試用 PIL 檢查
            try:
                with Image.open(io.BytesIO(image_data)) as img:
                    if img.format.lower() not in self.allowed_types:
                        raise HTTPException(
                            status_code=400,
                            detail=f"不支援的圖片格式，支援格式: {', '.join(self.allowed_types)}"
                        )
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"無效的圖片文件: {str(e)}")

        # 檢查文件名擴展名（如果提供）
        if filename:
            ext = filename.lower().split('.')[-1]
            if ext not in self.allowed_types:
                raise HTTPException(
                    status_code=400,
                    detail=f"不支援的文件擴展名: .{ext}"
                )

        return True

    def process_for_analysis(self, image_data: bytes) -> bytes:
        """
        處理圖片用於分析

        Args:
            image_data: 原始圖片數據

        Returns:
            處理後的圖片數據
        """
        try:
            with Image.open(io.BytesIO(image_data)) as img:
                # 轉換為 RGB 模式
                if img.mode in ('RGBA', 'LA', 'P'):
                    # 創建白色背景
                    background = Image.new('RGB', img.size, (255, 255, 255))
                    if img.mode == 'P':
                        img = img.convert('RGBA')
                    if img.mode in ('RGBA', 'LA'):
                        background.paste(img, mask=img.split()[-1])
                        img = background
                elif img.mode != 'RGB':
                    img = img.convert('RGB')

                # 調整圖片大小
                img = self._resize_image(img)

                # 增強圖片品質
                img = self._enhance_image(img)

                # 保存為 JPEG
                output = io.BytesIO()
                img.save(
                    output,
                    format='JPEG',
                    quality=self.output_quality,
                    optimize=True
                )
                output.seek(0)

                return output.getvalue()

        except Exception as e:
            raise HTTPException(status_code=500, detail=f"圖片處理失敗: {str(e)}")

    def _is_valid_image_type(self, mime_type: str) -> bool:
        """檢查 MIME 類型是否有效"""
        valid_mimes = {
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'webp': 'image/webp'
        }

        return any(
            mime_type == valid_mimes.get(ext)
            for ext in self.allowed_types
            if ext in valid_mimes
        )

    def _resize_image(self, img: Image.Image) -> Image.Image:
        """調整圖片大小"""
        width, height = img.size

        # 如果圖片尺寸在合理範圍內，不調整
        if width <= self.max_dimension and height <= self.max_dimension:
            return img

        # 計算縮放比例
        ratio = min(self.max_dimension / width, self.max_dimension / height)
        new_width = int(width * ratio)
        new_height = int(height * ratio)

        # 使用高品質重採樣
        return img.resize((new_width, new_height), Image.Resampling.LANCZOS)

    def _enhance_image(self, img: Image.Image) -> Image.Image:
        """增強圖片品質"""
        try:
            from PIL import ImageEnhance

            # 輕微提升對比度
            enhancer = ImageEnhance.Contrast(img)
            img = enhancer.enhance(1.1)

            # 輕微提升清晰度
            enhancer = ImageEnhance.Sharpness(img)
            img = enhancer.enhance(1.1)

            return img

        except ImportError:
            # 如果沒有 ImageEnhance，返回原圖
            return img
        except Exception:
            # 增強失敗，返回原圖
            return img

    def get_image_info(self, image_data: bytes) -> Dict[str, Any]:
        """
        獲取圖片資訊

        Args:
            image_data: 圖片數據

        Returns:
            圖片資訊字典
        """
        try:
            with Image.open(io.BytesIO(image_data)) as img:
                return {
                    "format": img.format,
                    "mode": img.mode,
                    "size": img.size,
                    "width": img.size[0],
                    "height": img.size[1],
                    "file_size_bytes": len(image_data),
                    "file_size_mb": round(len(image_data) / (1024 * 1024), 2)
                }

        except Exception as e:
            return {"error": str(e)}

    def create_thumbnail(self, image_data: bytes, size: Tuple[int, int] = (200, 200)) -> bytes:
        """
        創建縮略圖

        Args:
            image_data: 原始圖片數據
            size: 縮略圖尺寸

        Returns:
            縮略圖數據
        """
        try:
            with Image.open(io.BytesIO(image_data)) as img:
                # 轉換為 RGB
                if img.mode in ('RGBA', 'LA', 'P'):
                    background = Image.new('RGB', img.size, (255, 255, 255))
                    if img.mode == 'P':
                        img = img.convert('RGBA')
                    if img.mode in ('RGBA', 'LA'):
                        background.paste(img, mask=img.split()[-1])
                        img = background
                elif img.mode != 'RGB':
                    img = img.convert('RGB')

                # 創建縮略圖
                img.thumbnail(size, Image.Resampling.LANCZOS)

                # 保存
                output = io.BytesIO()
                img.save(output, format='JPEG', quality=80)
                output.seek(0)

                return output.getvalue()

        except Exception as e:
            raise HTTPException(status_code=500, detail=f"縮略圖創建失敗: {str(e)}")