from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Settings read from environment variables or backend/.env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str
    # Browsers send a secure cookie only over HTTPS. Turn off for local HTTP only.
    cookie_secure: bool = True
    # Address of the React app, used for links in emails.
    app_url: str
    smtp_host: str
    smtp_port: int
    mail_from: str


settings = Settings()
