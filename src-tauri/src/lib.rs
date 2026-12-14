use base64::{engine::general_purpose::STANDARD, Engine};
use serde::Serialize;
use std::fs;
use std::path::Path;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InfoAplicacion {
    pub nombre: String,
    pub version: String,
    pub plataforma: String,
    pub archivo_inicial: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ResultadoArchivoNativo {
    pub ruta: String,
    pub nombre_archivo: String,
    pub contenido_base64: String,
}

fn detectar_archivo_inicial() -> Option<String> {
    std::env::args()
        .skip(1)
        .find(|arg| arg.to_lowercase().ends_with(".clmim") && Path::new(arg).is_file())
}

#[tauri::command]
fn obtener_info_aplicacion(app: tauri::AppHandle) -> InfoAplicacion {
    let paquete = app.package_info();
    InfoAplicacion {
        nombre: paquete.name.clone(),
        version: paquete.version.to_string(),
        plataforma: std::env::consts::OS.to_string(),
        archivo_inicial: detectar_archivo_inicial(),
    }
}

#[tauri::command]
fn guardar_cuaderno_nativo(ruta: String, contenido_base64: String) -> Result<String, String> {
    let bytes = STANDARD
        .decode(contenido_base64)
        .map_err(|err| format!("No se pudo decodificar el archivo: {err}"))?;
    fs::write(&ruta, bytes).map_err(|err| format!("No se pudo escribir '{ruta}': {err}"))?;
    Ok(ruta)
}

#[tauri::command]
fn leer_cuaderno_nativo(ruta: String) -> Result<ResultadoArchivoNativo, String> {
    let bytes = fs::read(&ruta).map_err(|err| format!("No se pudo leer '{ruta}': {err}"))?;
    let nombre_archivo = Path::new(&ruta)
        .file_name()
        .and_then(|nombre| nombre.to_str())
        .unwrap_or("cuaderno.clmim")
        .to_string();

    Ok(ResultadoArchivoNativo {
        ruta,
        nombre_archivo,
        contenido_base64: STANDARD.encode(bytes),
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            obtener_info_aplicacion,
            guardar_cuaderno_nativo,
            leer_cuaderno_nativo
        ])
        .run(tauri::generate_context!())
        .expect("error al iniciar la aplicación CLMIM");
}
