locals {
  start_command = "./pocketbase serve --http=0.0.0.0:8090"
  notes = {
    dockerfile = "Copia pocketbase, render-start.sh, y ${var.snapshot_file}; expone puerto; CMD ejecuta el script."
    start      = "render-start.sh restaura snapshot si /app/pb_data está vacío y luego ejecuta PocketBase."
  }
}
