// src/app/api/marcas/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dataFilePath = path.join(process.cwd(), 'data', 'marcas.json');
const telasFilePath = path.join(process.cwd(), 'data', 'telas.json'); // Ruta para el archivo de telas

export async function GET() {
  try {
    const dataDir = path.dirname(dataFilePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (!fs.existsSync(dataFilePath)) {
      fs.writeFileSync(dataFilePath, JSON.stringify([], null, 2), 'utf8');
      return NextResponse.json([]);
    }

    const fileData = fs.readFileSync(dataFilePath, 'utf8');
    if (!fileData.trim()) {
      fs.writeFileSync(dataFilePath, JSON.stringify([], null, 2), 'utf8');
      return NextResponse.json([]);
    }

    const marcas = JSON.parse(fileData);
    return NextResponse.json(Array.isArray(marcas) ? marcas : []);
  } catch (error) {
    console.error('Error al leer marcas.json:', error);
    return NextResponse.json([]);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { marca } = body;

    if (!marca) {
      return NextResponse.json({ error: 'La marca es obligatoria' }, { status: 400 });
    }

    const timestamp = Date.now();
    const nuevaMarca = {
      id: timestamp,
      marca: marca.trim(),
    };

    let marcas = [];
    const dataDir = path.dirname(dataFilePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (fs.existsSync(dataFilePath)) {
      const fileData = fs.readFileSync(dataFilePath, 'utf8');
      if (fileData.trim()) {
        try {
          marcas = JSON.parse(fileData);
          if (!Array.isArray(marcas)) marcas = [];
        } catch {
          marcas = [];
        }
      }
    }

    marcas.push(nuevaMarca);
    fs.writeFileSync(dataFilePath, JSON.stringify(marcas, null, 2), 'utf8');

    return NextResponse.json({ success: true, data: nuevaMarca });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error al guardar la marca' }, { status: 500 });
  }
}

// Método DELETE para eliminar la marca y sus telas asociadas en cascada
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'El ID es obligatorio' }, { status: 400 });
    }

    if (!fs.existsSync(dataFilePath)) {
      return NextResponse.json({ error: 'No se encontraron datos de marcas' }, { status: 404 });
    }

    const fileData = fs.readFileSync(dataFilePath, 'utf8');
    let marcas = JSON.parse(fileData);

    if (!Array.isArray(marcas)) {
      marcas = [];
    }

    // Buscamos la marca que se va a eliminar para obtener su nombre (o propiedad marca/nombre)
    const marcaAeliminar = marcas.find((item: any) => item.id.toString() === id);

    if (!marcaAeliminar) {
      return NextResponse.json({ error: 'La marca no existe' }, { status: 404 });
    }

    const nombreMarca = marcaAeliminar.marca || marcaAeliminar.nombre || '';

    // 1. Filtramos las marcas para remover la seleccionada
    const marcasFiltradas = marcas.filter((item: any) => item.id.toString() !== id);
    fs.writeFileSync(dataFilePath, JSON.stringify(marcasFiltradas, null, 2), 'utf8');

    // 2. Si existe el archivo de telas, eliminamos también las telas que pertenezcan a esta marca
    if (fs.existsSync(telasFilePath)) {
      const telasData = fs.readFileSync(telasFilePath, 'utf8');
      let telas = JSON.parse(telasData);

      if (Array.isArray(telas) && nombreMarca) {
        // Filtramos conservando únicamente las telas cuya marca NO coincida con la eliminada
        const telasFiltradas = telas.filter(
          (t: any) => (t?.marca || '').toLowerCase() !== nombreMarca.toLowerCase()
        );
        fs.writeFileSync(telasFilePath, JSON.stringify(telasFiltradas, null, 2), 'utf8');
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Marca y sus telas asociadas eliminadas con éxito' 
    });
  } catch (error) {
    console.error('Error al eliminar la marca y sus telas:', error);
    return NextResponse.json({ error: 'Error al eliminar la marca' }, { status: 500 });
  }
}