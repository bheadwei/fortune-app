"""
身份驗證服務
"""

from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from passlib.context import CryptContext
from jose import JWTError, jwt

from app.core.config import settings


class AuthService:
    """身份驗證服務類"""

    def __init__(self):
        self.pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        self.secret_key = settings.SECRET_KEY
        self.algorithm = "HS256"
        self.access_token_expire_minutes = settings.ACCESS_TOKEN_EXPIRE_MINUTES

    def hash_password(self, password: str) -> str:
        """
        雜湊密碼

        Args:
            password: 明文密碼

        Returns:
            雜湊後的密碼
        """
        return self.pwd_context.hash(password)

    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """
        驗證密碼

        Args:
            plain_password: 明文密碼
            hashed_password: 雜湊密碼

        Returns:
            密碼是否正確
        """
        return self.pwd_context.verify(plain_password, hashed_password)

    def create_access_token(
        self,
        data: Dict[str, Any],
        expires_delta: Optional[timedelta] = None
    ) -> str:
        """
        創建 JWT 訪問令牌

        Args:
            data: 要編碼的數據
            expires_delta: 過期時間差

        Returns:
            JWT 令牌字符串
        """
        to_encode = data.copy()

        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=self.access_token_expire_minutes)

        to_encode.update({"exp": expire})
        to_encode.update({"iat": datetime.utcnow()})

        encoded_jwt = jwt.encode(to_encode, self.secret_key, algorithm=self.algorithm)
        return encoded_jwt

    def verify_token(self, token: str) -> Dict[str, Any]:
        """
        驗證 JWT 令牌

        Args:
            token: JWT 令牌

        Returns:
            解碼後的數據

        Raises:
            JWTError: 令牌無效時拋出
        """
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            return payload
        except JWTError:
            raise JWTError("Invalid token")

    def is_token_expired(self, token: str) -> bool:
        """
        檢查令牌是否過期

        Args:
            token: JWT 令牌

        Returns:
            是否過期
        """
        try:
            payload = self.verify_token(token)
            exp = payload.get("exp")
            if exp:
                expire_time = datetime.fromtimestamp(exp)
                return datetime.utcnow() > expire_time
            return True
        except JWTError:
            return True

    def get_token_payload(self, token: str) -> Optional[Dict[str, Any]]:
        """
        安全獲取令牌負載

        Args:
            token: JWT 令牌

        Returns:
            負載數據或 None
        """
        try:
            return self.verify_token(token)
        except JWTError:
            return None

    def create_refresh_token(self, user_id: int) -> str:
        """
        創建刷新令牌

        Args:
            user_id: 用戶ID

        Returns:
            刷新令牌
        """
        data = {
            "sub": str(user_id),
            "type": "refresh"
        }
        # 刷新令牌有效期更長（30天）
        expires_delta = timedelta(days=30)
        return self.create_access_token(data, expires_delta)

    def validate_password_strength(self, password: str) -> Dict[str, Any]:
        """
        驗證密碼強度

        Args:
            password: 密碼

        Returns:
            驗證結果
        """
        result = {
            "is_valid": True,
            "messages": [],
            "score": 0
        }

        # 檢查長度
        if len(password) < 8:
            result["is_valid"] = False
            result["messages"].append("密碼長度至少需要 8 個字元")
        else:
            result["score"] += 1

        # 檢查是否包含數字
        if any(c.isdigit() for c in password):
            result["score"] += 1
        else:
            result["messages"].append("建議包含數字")

        # 檢查是否包含大寫字母
        if any(c.isupper() for c in password):
            result["score"] += 1
        else:
            result["messages"].append("建議包含大寫字母")

        # 檢查是否包含小寫字母
        if any(c.islower() for c in password):
            result["score"] += 1
        else:
            result["messages"].append("建議包含小寫字母")

        # 檢查是否包含特殊字符
        special_chars = "!@#$%^&*()_+-=[]{}|;:,.<>?"
        if any(c in special_chars for c in password):
            result["score"] += 1
        else:
            result["messages"].append("建議包含特殊字符")

        # 評估強度
        if result["score"] >= 4:
            result["strength"] = "強"
        elif result["score"] >= 3:
            result["strength"] = "中等"
        elif result["score"] >= 2:
            result["strength"] = "弱"
        else:
            result["strength"] = "很弱"

        return result

    def generate_secure_token(self, length: int = 32) -> str:
        """
        生成安全隨機令牌

        Args:
            length: 令牌長度

        Returns:
            隨機令牌
        """
        import secrets
        import string

        alphabet = string.ascii_letters + string.digits
        return ''.join(secrets.choice(alphabet) for _ in range(length))