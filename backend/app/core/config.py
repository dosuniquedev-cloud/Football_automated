from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Football Match Notification Platform"
    POSTGRES_USER: str = "football_user"
    POSTGRES_PASSWORD: str = "football_password"
    POSTGRES_DB: str = "football_db"
    POSTGRES_HOST: str = "localhost"
    POSTGRES_PORT: str = "5432"

    REDIS_HOST: str = "localhost"
    REDIS_PORT: str = "6379"

    FOOTBALL_DATA_API_KEY: str = ""
    FOOTBALL_DATA_API_BASE_URL: str = "https://v3.football.api-sports.io"
    FACEBOOK_ACCESS_TOKEN: str = ""
    FACEBOOK_PAGE_ID: str = ""
    WHATSAPP_BOT_URL: str = "http://localhost:3001/send"

    @property
    def DATABASE_URL(self) -> str:
        return f"postgresql://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
