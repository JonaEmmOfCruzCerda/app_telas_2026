import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');
const telasFilePath = path.join(dataDir, 'telas.json');
const marcasFilePath = path.join(dataDir, 'marcas.json'); // O el archivo donde guardes tus marcas

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const itemsImportados = body.data; // Espera un array con la estructura que pasaste

    if (!Array.isArray(itemsImportados)) {
      return NextResponse.json({ error: 'El formato JSON no es válido, se esperaba un arreglo.' }, { status: 400 });
    }

    // Asegurar que exista la carpeta data
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // 1. Leer telas actuales (si existen) para fusionar o reemplazar según prefieras
    let telasActuales: any[] = [];
    if (fs.existsSync(telasFilePath)) {
      const fileData = fs.readFileSync(telasFilePath, 'utf8');
      if (fileData.trim()) {
        try {
          telasActuales = JSON.parse(fileData);
        } catch {
          telasActuales = [];
        }
      }
    }

    // Extraer marcas únicas del JSON importado
    // Asumiendo que cada objeto tiene una propiedad 'marca'
    const marcasSet = new Set<string>();
    itemsImportados.forEach((item) => {
      if (item.marca) {
        // Normalizar en mayúsculas o mantener original
        marcasSet.add(item.marca.trim().toUpperCase());
      }
    });

    // Leer marcas actuales para no sobrescribir las que ya existan
    let marcasActuales: any[] = [];
    if (fs.existsSync(marcasFilePath)) {
      const marcasData = fs.readFileSync(marcasFilePath, 'utf8');
      if (marcasData.trim()) {
        try {
          marcasActuales = JSON.parse(marcasData);
        } catch {
          marcasActuales = [];
        }
      }
    }

    // Crear la estructura de marcas si guardas objetos o strings
    // Si tus marcas son un array de strings o de objetos (ej: { id, nombre })
    const nombresMarcasActuales = new Set(marcasActuales.map((m: any) => typeof m === 'string' ? m : m.nombre));
    
    marcasSet.forEach((marcaNombre) => {
      if (!nombresMarcasActuales.has(marcaNombre)) {
        // Agregamos la marca (puedes adaptarlo si tu marcas.json guarda objetos complejos)
        marcasActuales.push({
          id: Date.now() + Math.random(),
          nombre: marcaNombre,
        });
      }
    });

    // Guardar las marcas actualizadas
    fs.writeFileSync(marcasFilePath, JSON.stringify(marcasActuales, null, 2), 'utf8');

    // 2. Procesar las telas (evitando duplicados por ID si ya existen)
    const idsExistentes = new Set(telasActuales.map((t: any) => t.id));
    
    itemsImportados.forEach((nuevaTela) => {
      if (!idsExistentes.has(nuevaTela.id)) {
        telasActuales.push({
          ...nuevaTela,
          marca: nuevaTela.marca ? nuevaTela.marca.trim().toUpperCase() : 'SIN MARCA'
        });
      }
    });

    // Guardar las telas actualizadas
    fs.writeFileSync(telasFilePath, JSON.stringify(telasActuales, null, 2), 'utf8');

    return NextResponse.json({
      success: true,
      message: `Se importaron correctamente ${itemsImportados.length} elementos, separando marcas y telas.`,
      totalTelas: telasActuales.length,
      totalMarcas: marcasActuales.length
    });

  } catch (error) {
    console.error('Error al importar el JSON:', error);
    return NextResponse.json({ error: 'Hubo un error al procesar el archivo JSON' }, { status: 500 });
  }
}