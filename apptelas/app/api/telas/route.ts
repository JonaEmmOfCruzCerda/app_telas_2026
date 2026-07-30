// src/app/api/telas/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dataFilePath = path.join(process.cwd(), 'data', 'telas.json');

export async function GET() {
  try {
    const dataDir = path.dirname(dataFilePath);
    
    // Asegurar que la carpeta 'data' exista
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // Si el archivo no existe o está completamente vacío, lo inicializamos con []
    if (!fs.existsSync(dataFilePath)) {
      fs.writeFileSync(dataFilePath, JSON.stringify([], null, 2), 'utf8');
      return NextResponse.json([]);
    }

    const fileData = fs.readFileSync(dataFilePath, 'utf8');
    
    if (!fileData.trim()) {
      fs.writeFileSync(dataFilePath, JSON.stringify([], null, 2), 'utf8');
      return NextResponse.json([]);
    }

    const telas = JSON.parse(fileData);
    return NextResponse.json(Array.isArray(telas) ? telas : []);
  } catch (error) {
    console.error('Error al leer telas.json:', error);
    return NextResponse.json([]);
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    
    const marca = formData.get('marca') as string;
    const tela = formData.get('tela') as string;
    const colorTela = formData.get('colorTela') as string;
    const codigoCierre = formData.get('codigoCierre') as string;
    const colorCierre = formData.get('colorCierre') as string;
    const codigoHilo = formData.get('codigoHilo') as string;
    const colorHilo = formData.get('colorHilo') as string;

    const telaImgFile = formData.get('telaImg') as File;
    const cierreImgFile = formData.get('cierreImg') as File;
    const hiloImgFile = formData.get('hiloImg') as File;

    const timestamp = Date.now();
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const saveFile = async (file: File, prefix: string) => {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const filename = `${timestamp}_${prefix}_${file.name.replace(/\s+/g, '_')}`;
      const filePath = path.join(uploadDir, filename);
      fs.writeFileSync(filePath, buffer);
      return filename;
    };

    const telaImg = telaImgFile ? await saveFile(telaImgFile, 'tela') : '';
    const cierreImg = cierreImgFile ? await saveFile(cierreImgFile, 'cierre') : '';
    const hiloImg = hiloImgFile ? await saveFile(hiloImgFile, 'hilo') : '';

    const nuevaTela = {
      id: timestamp,
      marca,
      tela,
      colorTela,
      codigoCierre,
      colorCierre,
      codigoHilo,
      colorHilo,
      telaImg,
      cierreImg,
      hiloImg,
    };

    let telas = [];
    const dataDir = path.dirname(dataFilePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (fs.existsSync(dataFilePath)) {
      const fileData = fs.readFileSync(dataFilePath, 'utf8');
      if (fileData.trim()) {
        try {
          telas = JSON.parse(fileData);
          if (!Array.isArray(telas)) telas = [];
        } catch {
          telas = [];
        }
      }
    }

    telas.push(nuevaTela);
    fs.writeFileSync(dataFilePath, JSON.stringify(telas, null, 2), 'utf8');

    return NextResponse.json({ success: true, data: nuevaTela });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error al guardar la tela' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const formData = await request.formData();
    
    const id = formData.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID no proporcionado' }, { status: 400 });
    }

    const idNumber = Number(id);

    // Leer archivo actual
    if (!fs.existsSync(dataFilePath)) {
      return NextResponse.json({ error: 'No se encontraron registros' }, { status: 404 });
    }

    const fileData = fs.readFileSync(dataFilePath, 'utf8');
    let telas = JSON.parse(fileData);
    if (!Array.isArray(telas)) telas = [];

    const index = telas.findIndex((t: any) => t.id === idNumber);
    if (index === -1) {
      return NextResponse.json({ error: 'Tela no encontrada' }, { status: 404 });
    }

    const telaActual = telas[index];

    // Recoger nuevos datos del formulario
    const marca = formData.get('marca') as string || telaActual.marca;
    const tela = formData.get('tela') as string || telaActual.tela;
    const colorTela = formData.get('colorTela') as string || telaActual.colorTela;
    const codigoCierre = formData.get('codigoCierre') as string || telaActual.codigoCierre;
    const colorCierre = formData.get('colorCierre') as string || telaActual.colorCierre;
    const codigoHilo = formData.get('codigoHilo') as string || telaActual.codigoHilo;
    const colorHilo = formData.get('colorHilo') as string || telaActual.colorHilo;

    const telaImgFile = formData.get('telaImg') as File | null;
    const cierreImgFile = formData.get('cierreImg') as File | null;
    const hiloImgFile = formData.get('hiloImg') as File | null;

    const timestamp = Date.now();
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');

    const saveFile = async (file: File, prefix: string) => {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const filename = `${timestamp}_${prefix}_${file.name.replace(/\s+/g, '_')}`;
      const filePath = path.join(uploadDir, filename);
      fs.writeFileSync(filePath, buffer);
      return filename;
    };

    // Mantener las imágenes anteriores si no se subieron nuevas
    let telaImg = telaActual.telaImg;
    let cierreImg = telaActual.cierreImg;
    let hiloImg = telaActual.hiloImg;

    if (telaImgFile && telaImgFile.size > 0) {
      telaImg = await saveFile(telaImgFile, 'tela');
    }
    if (cierreImgFile && cierreImgFile.size > 0) {
      cierreImg = await saveFile(cierreImgFile, 'cierre');
    }
    if (hiloImgFile && hiloImgFile.size > 0) {
      hiloImg = await saveFile(hiloImgFile, 'hilo');
    }

    // Actualizar el objeto conservando el ID original
    telas[index] = {
      id: idNumber,
      marca,
      tela,
      colorTela,
      codigoCierre,
      colorCierre,
      codigoHilo,
      colorHilo,
      telaImg,
      cierreImg,
      hiloImg,
    };

    fs.writeFileSync(dataFilePath, JSON.stringify(telas, null, 2), 'utf8');

    return NextResponse.json({ success: true, data: telas[index] });
  } catch (error) {
    console.error('Error al actualizar la tela:', error);
    return NextResponse.json({ error: 'Error al actualizar la tela' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID no proporcionado' }, { status: 400 });
    }

    const idNumber = Number(id);

    if (!fs.existsSync(dataFilePath)) {
      return NextResponse.json({ error: 'No se encontraron registros' }, { status: 404 });
    }

    const fileData = fs.readFileSync(dataFilePath, 'utf8');
    let telas = JSON.parse(fileData);
    if (!Array.isArray(telas)) telas = [];

    const index = telas.findIndex((t: any) => t.id === idNumber);
    if (index === -1) {
      return NextResponse.json({ error: 'Tela no encontrada' }, { status: 404 });
    }

    // Opcional: Eliminar los archivos físicos de la carpeta public/uploads si lo deseas
    const telaAEliminar = telas[index];
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');

    ['telaImg', 'cierreImg', 'hiloImg'].forEach((imgKey) => {
      const imgName = telaAEliminar[imgKey];
      if (imgName) {
        const imagePath = path.join(uploadDir, imgName);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      }
    });

    // Filtrar para remover la tela seleccionada
    const telasFiltradas = telas.filter((t: any) => t.id !== idNumber);

    fs.writeFileSync(dataFilePath, JSON.stringify(telasFiltradas, null, 2), 'utf8');

    return NextResponse.json({ success: true, message: 'Tela eliminada con éxito' });
  } catch (error) {
    console.error('Error al eliminar la tela:', error);
    return NextResponse.json({ error: 'Error al eliminar la tela' }, { status: 500 });
  }
}