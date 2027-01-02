from app.config import settings
from app.mail import send_mail


def send_reset_email(email: str, token: str) -> None:
    # Browsers never send the part after "#" to a server, so the token stays out of
    # server logs.
    link = f"{settings.app_url}/reset-password#token={token}"
    send_mail(
        to=email,
        subject="Reset your clinic password",
        body=(
            "Open this link to choose a new password:\n\n"
            f"{link}\n\n"
            "It works once and expires in 30 minutes. If you did not ask for this, "
            "you can ignore this email.\n"
        ),
    )
