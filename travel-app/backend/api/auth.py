from datetime import datetime, timedelta
from jose import JWTError, jwt
from email.message import EmailMessage
import hashlib
import hmac
import secrets
import smtplib
import os
import time

# Configuration
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-here")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60
OTP_EXPIRE_SECONDS = 300

PASSWORD_ITERATIONS = 120000

class MockRedis:
    def __init__(self):
        self.data = {}
    def setex(self, key, ttl_seconds, value):
        self.data[key] = (value, time.time() + ttl_seconds)
    def get(self, key):
        item = self.data.get(key)
        if not item:
            return None
        value, expires_at = item
        if time.time() >= expires_at:
            self.data.pop(key, None)
            return None
        return value
    def delete(self, key):
        self.data.pop(key, None)

redis_client = MockRedis()

def verify_password(plain_password, hashed_password):
    if not hashed_password:
        return False
    try:
        algorithm, iterations, salt, stored_hash = hashed_password.split("$", 3)
    except ValueError:
        return False
    if algorithm != "pbkdf2_sha256":
        return False
    test_hash = hashlib.pbkdf2_hmac(
        "sha256",
        plain_password.encode("utf-8"),
        bytes.fromhex(salt),
        int(iterations),
    ).hex()
    return hmac.compare_digest(test_hash, stored_hash)

def get_password_hash(password):
    salt = secrets.token_bytes(16)
    password_hash = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt,
        PASSWORD_ITERATIONS,
    ).hex()
    return f"pbkdf2_sha256${PASSWORD_ITERATIONS}${salt.hex()}${password_hash}"

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def send_otp(target: str):
    """Generate an OTP, store it, and email it when SMTP is configured."""
    otp = f"{secrets.randbelow(900000) + 100000}"
    redis_client.setex(f"otp:{target}", OTP_EXPIRE_SECONDS, otp)

    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_password = os.getenv("SMTP_PASSWORD")
    smtp_from = os.getenv("SMTP_FROM", smtp_user or "no-reply@atlas-planner.local")
    smtp_tls = os.getenv("SMTP_TLS", "true").lower() != "false"
    missing_config = [
        name
        for name, value in {
            "SMTP_HOST": smtp_host,
            "SMTP_USER": smtp_user,
            "SMTP_PASSWORD": smtp_password,
            "SMTP_FROM": smtp_from,
        }.items()
        if not value
    ]

    if missing_config:
        reason = f"Missing SMTP config: {', '.join(missing_config)}"
        print(f"ERROR: {reason}. OTP email was not sent.")
        return {"sent": False, "reason": reason}

    message = EmailMessage()
    message["Subject"] = "Your Atlas Planner OTP"
    message["From"] = smtp_from
    message["To"] = target
    message.set_content(
        f"Your Atlas Planner verification code is {otp}.\n\n"
        "This code expires in 5 minutes."
    )

    try:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as server:
            if smtp_tls:
                server.starttls()
            if smtp_user and smtp_password:
                server.login(smtp_user, smtp_password)
            server.send_message(message)
        return {"sent": True}
    except Exception as exc:
        print(f"ERROR: Failed to send OTP email to {target}: {exc}")
        return {"sent": False, "reason": "Email delivery failed"}

def verify_otp(target: str, otp: str):
    key = f"otp:{target}"
    stored_otp = redis_client.get(key)
    if isinstance(stored_otp, bytes):
        stored_otp = stored_otp.decode("utf-8")
    if stored_otp == otp:
        redis_client.delete(key)
        return True
    return False
