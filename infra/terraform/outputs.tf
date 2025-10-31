output "api_healthcheck" {
  value       = "https://pb-backend-production-6831.up.railway.app/api/health"
  description = "Endpoint para validar estado"
}
output "admin_ui" {
  value       = "https://pb-backend-production-6831.up.railway.app/_/"
  description = "Panel administrativo de PocketBase"
}
