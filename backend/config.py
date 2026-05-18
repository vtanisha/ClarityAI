from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "llama3"
    ollama_embed_model: str = "nomic-embed-text"
    chroma_persist_dir: str = "./storage/chroma_db"
    upload_dir: str = "./storage/uploads"
    cors_origin: str = "http://localhost:5173"
    max_upload_bytes: int = 20 * 1024 * 1024


settings = Settings()
