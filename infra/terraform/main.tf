# Variables principales del backend ZENTRY
variable "service_name" {
  description = "Nombre lógico del backend en la plataforma"
  type        = string
  default     = "pb-backend"
}

variable "railway_project" {
  description = "Nombre/ID del proyecto en Railway"
  type        = string
  default     = "pb-backend-production"
}

variable "api_port" {
  description = "Puerto donde escucha PocketBase dentro del contenedor"
  type        = number
  default     = 8090
}

variable "api_base_url" {
  description = "URL pública del backend en Railway"
  type        = string
  default     = "https://pb-backend-production-6831.up.railway.app"
}

variable "cors_allowed_origins" {
  description = "Orígenes permitidos para CORS"
  type        = list(string)
  default     = [
    "http://localhost:5173",
    "https://pb-backend-production-6831.up.railway.app/"
  ]
}

variable "snapshot_file" {
  description = "Nombre del snapshot embebido en la imagen"
  type        = string
  default     = "pb_data.tar.gz"
}

variable "frontend_url" {
  description = "URL pública del frontend ZENTRY en Railway"
  type        = string
  default     = ""
}
-------------------------------------------------------------------------------------
# Servicio backend: PocketBase para ZENTRY 

resource "zentry_service" "backend" {
  name    = var.service_name
  project = var.railway_project

  type          = "pocketbase"
  internal_port = var.api_port
  public_url    = var.api_base_url

  cors_allowed_origins = var.cors_allowed_origins
  snapshot_file        = var.snapshot_file
}
-------------------------------------------------------------------------------------
# Base de datos embebida de PocketBase (SQLite) para ZENTRY

resource "zentry_database" "pocketbase_sqlite" {
  engine    = "sqlite"
  location  = "embebida_en_contenedor"
  snapshot  = var.snapshot_file
  owner     = zentry_service.backend.name
  description = "Base de datos de ZENTRY gestionada por PocketBase dentro del servicio backend."
}
-------------------------------------------------------------------------------------
# Servicio frontend: PWA ZENTRY (documental)

resource "zentry_service" "frontend" {
  name    = "zentry-frontend"
  project = var.railway_project  # Se asume mismo proyecto en Railway que el backend

  type       = "react_vite_pwa"
  public_url = var.frontend_url

  description = "Frontend de ZENTRY construido con React + Vite y desplegado en Railway."
}
-------------------------------------------------------------------------------------