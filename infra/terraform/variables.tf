variable "service_name" {
  description = "Nombre lógico del backend en la plataforma (Railway)"
  type        = string
  default     = "pb-backend"
}

variable "railway_project" {
  description = "Nombre/ID del proyecto en Railway (documental)"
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
  description = "Orígenes permitidos para CORS (frontend)"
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
