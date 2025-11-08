# --- main.tf (Proyecto: Front React + Backend PocketBase en Railway) ---

#################################
# Proveedor (documental)
#################################
# En la práctica usamos Railway para correr los servicios.
provider "railway" {}

#################################
# Variables clave
#################################
variable "service_name"   { type = string, default = "pb-backend" }
variable "frontend_name"  { type = string, default = "front-vite" }
variable "api_base_url"   { type = string, default = "https://pb-backend-production-6831.up.railway.app" }
variable "api_port"       { type = number, default = 8090 }
variable "snapshot_file"  { type = string, default = "pb_data.tar.gz" }

variable "cors_allowed_origins" {
  description = "Dominios desde donde el navegador puede llamar a la API"
  type        = list(string)
  default     = [
    "http://localhost:5173",
    "https://tu-frontend-produccion.up.railway.app"
  ]
}

variable "vite_envs" {
  description = "Variables que necesita Vite en el front"
  type        = map(string)
  default = {
    VITE_API_BASE = "https://pb-backend-production-6831.up.railway.app"
  }
}

#################################
# Backend: PocketBase
#################################
# Imagen Docker construida desde el repo.
# Al arrancar, un script restaura el snapshot (si hace falta) y ejecuta PocketBase.
resource "railway_service" "backend_pocketbase" {
  name  = var.service_name
  image = "docker-image-built-from-repo"   # referencia documental
  port  = var.api_port                     # PocketBase escucha aquí dentro del contenedor

  # CORS y demás envs relevantes
  env = {
    PB_CORS_ALLOWED_ORIGINS = join(",", var.cors_allowed_origins)
  }

  # Snapshot con colecciones/reglas/datos exportados del entorno local
  artifact = var.snapshot_file
}

#################################
# Frontend: React + Vite
#################################
# Se construye el front y se expone con la URL del backend en variables Vite.
resource "railway_service" "frontend_react" {
  name  = var.frontend_name
  build = "npm ci && npm run build"
  env   = var.vite_envs

  depends_on = [railway_service.backend_pocketbase]
}

#################################
# (Opcional) Escalabilidad / Balanceo
#################################
# Si hiciera falta alta disponibilidad, la plataforma permite levantar réplicas.
# Con dos réplicas, Railway balancea tráfico a la misma URL pública.
# Descomentar si lo quieres mostrar:
#
# resource "railway_service" "backend_pocketbase" {
#   # ...
#   replicas = 2  # balanceo gestionado por la plataforma
# }

#################################
# Salidas útiles (demo/validación)
#################################
output "api_healthcheck" {
  value       = "${var.api_base_url}/api/health"
  description = "Ping rápido para validar el backend"
}

output "admin_ui" {
  value       = "${var.api_base_url}/_/"
  description = "Panel administrativo de PocketBase"
}

output "resumen" {
  description = "Foto rápida de cómo está armado"
  value = {
    backend = {
      service = railway_service.backend_pocketbase.name
      port    = var.api_port
      cors    = var.cors_allowed_origins
      snapshot= var.snapshot_file
    }
    frontend = {
      service = railway_service.frontend_react.name
      build   = "npm ci && npm run build"
      envs    = var.vite_envs
    }
  }
}


-------------------------------2.Balanceador---------------------------------------

# Escalamiento del backend en Railway (balanceo gestionado por la plataforma)
resource "railway_service" "backend_pocketbase" {
  name     = var.service_name
  image    = "docker-image-built-from-repo"
  port     = var.api_port
  env      = { PB_CORS_ALLOWED_ORIGINS = join(",", var.cors_allowed_origins) }
  artifact = var.snapshot_file

  replicas = 2   # <<-- la plataforma balancea esta URL entre ambas réplicas
}

output "backend_url_publica" {
  value = var.api_base_url
}

--------------------------------------------------------------------------------------
#################################
# Patrón asíncrono (documental)
#################################

# Cola de tareas (conceptual). En cloud real sería SQS/RabbitMQ/Redis Streams.
resource "queue" "tareas_app" {
  name = "cola-tareas-app"   # uso: "email_bienvenida", "export_reporte", etc.
}

# Frontend publica tareas en la cola (registro, exportaciones, etc.)
resource "publisher" "front_publicador" {
  depends_on = [queue.tareas_app, railway_service.frontend_react]
  notes      = "El front invoca un endpoint ligero o SDK para encolar mensajes (JSON)."
}

# Worker que consume la cola y hace el trabajo pesado.
resource "worker" "procesador_tareas" {
  name       = "worker-app"
  image      = "docker-image-worker"         # documental
  subscribe  = queue.tareas_app.name
  env = {
    # variables necesarias (API del correo, PB URL/token de servicio, etc.)
    API_BACKEND = https://pb-backend-production-6831.up.railway.app/api/health
  }
  notes = "Ejecuta: enviar correos de bienvenida, generar reportes, notificar por email."
}
--------------------------------------------------------------------------------------