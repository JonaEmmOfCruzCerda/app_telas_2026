'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@iconify/react';

interface MarcaItem {
  id: number;
  marca?: string;
  nombre?: string;
}

interface TelaItem {
  id: number;
  marca: string;
  tela: string;
  colorTela: string;
  codigoCierre: string;
  colorCierre: string;
  codigoHilo: string;
  colorHilo: string;
  telaImg: string;
  cierreImg: string;
  hiloImg: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');
  
  const [activeTab, setActiveTab] = useState<'registrar' | 'view' | 'importar'>('registrar');

  const [carpetaSeleccionada, setCarpetaSeleccionada] = useState<string | null>(null);
  const [telaSeleccionadaDetalle, setTelaSeleccionadaDetalle] = useState<TelaItem | null>(null);

  const [modalEditarMarca, setModalEditarMarca] = useState<MarcaItem | null>(null);
  const [modalEditarTela, setModalEditarTela] = useState<TelaItem | null>(null);
  const [modalEliminarMarca, setModalEliminarMarca] = useState<MarcaItem | null>(null);
  const [modalEliminarTela, setModalEliminarTela] = useState<TelaItem | null>(null);

  const [editFilesTela, setEditFilesTela] = useState({
    telaImg: null as File | null,
    cierreImg: null as File | null,
    hiloImg: null as File | null,
  });

  const [marcasList, setMarcasList] = useState<MarcaItem[]>([]);
  const [telasList, setTelasList] = useState<TelaItem[]>([]);
  const [marcaSeleccionada, setMarcaSeleccionada] = useState('');

  const [formMarca, setFormMarca] = useState({
    marca: '',
  });

  const [formTela, setFormTela] = useState({
    tela: '',
    colorTela: '',
    codigoCierre: '',
    colorCierre: '',
    codigoHilo: '',
    colorHilo: '',
  });

  const [filesTela, setFilesTela] = useState({
    telaImg: null as File | null,
    cierreImg: null as File | null,
    hiloImg: null as File | null,
  });

  const cargarDatos = () => {
    Promise.all([
      fetch('/api/marcas').then((res) => res.json()),
      fetch('/api/telas').then((res) => res.json())
    ])
      .then(([marcasData, telasData]) => {
        if (Array.isArray(marcasData)) setMarcasList(marcasData);
        if (Array.isArray(telasData)) setTelasList(telasData);
      })
      .catch((err) => console.error('Error al cargar datos:', err));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleMarcaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormMarca({ ...formMarca, [e.target.name]: e.target.value });
  };

  const handleTelaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormTela({ ...formTela, [e.target.name]: e.target.value });
  };

  const handleFilesTelaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFilesTela({ ...filesTela, [e.target.name]: e.target.files[0] });
    }
  };

  const handleSubmitMarca = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMensaje('');

    try {
      const res = await fetch('/api/marcas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formMarca),
      });

      if (res.ok) {
        setMensaje('¡Marca creada con éxito!');
        setFormMarca({ marca: '' });
        cargarDatos();
      } else {
        setMensaje('Error al guardar la marca');
      }
    } catch (err) {
      console.error(err);
      setMensaje('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitTela = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!marcaSeleccionada) {
      setMensaje('Selecciona una marca primero.');
      return;
    }

    setLoading(true);
    setMensaje('');

    const formData = new FormData();
    formData.append('marca', marcaSeleccionada);
    formData.append('tela', formTela.tela);
    formData.append('colorTela', formTela.colorTela);
    formData.append('codigoCierre', formTela.codigoCierre);
    formData.append('colorCierre', formTela.colorCierre);
    formData.append('codigoHilo', formTela.codigoHilo);
    formData.append('colorHilo', formTela.colorHilo);

    if (filesTela.telaImg) formData.append('telaImg', filesTela.telaImg);
    if (filesTela.cierreImg) formData.append('cierreImg', filesTela.cierreImg);
    if (filesTela.hiloImg) formData.append('hiloImg', filesTela.hiloImg);

    try {
      const res = await fetch('/api/telas', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        setMensaje('¡Tela creada con éxito y guardada!');
        setFormTela({
          tela: '',
          colorTela: '',
          codigoCierre: '',
          colorCierre: '',
          codigoHilo: '',
          colorHilo: '',
        });
        setFilesTela({ telaImg: null, cierreImg: null, hiloImg: null });
        cargarDatos();
      } else {
        setMensaje('Error al guardar la tela');
      }
    } catch (err) {
      console.error(err);
      setMensaje('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleActualizarMarca = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalEditarMarca) return;
    setLoading(true);
    setMensaje('');

    const nombreAModificar = modalEditarMarca.marca || modalEditarMarca.nombre || '';

    try {
      const res = await fetch(`/api/marcas?id=${modalEditarMarca.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ marca: nombreAModificar }),
      });

      if (res.ok) {
        setMensaje('¡Línea de tela actualizada con éxito!');
        setModalEditarMarca(null);
        cargarDatos();
      } else {
        setMensaje('Error al actualizar la línea de tela');
      }
    } catch (err) {
      console.error(err);
      setMensaje('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarMarca = async () => {
    if (!modalEliminarMarca) return;
    setLoading(true);
    setMensaje('');

    try {
      const res = await fetch(`/api/marcas?id=${modalEliminarMarca.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setMensaje('¡Línea de tela eliminada con éxito!');
        setModalEliminarMarca(null);
        setCarpetaSeleccionada(null);
        cargarDatos();
      } else {
        setMensaje('Error al eliminar la línea de tela');
      }
    } catch (err) {
      console.error(err);
      setMensaje('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleActualizarTela = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalEditarTela) return;
    setLoading(true);
    setMensaje('');

    const formData = new FormData();
    formData.append('id', modalEditarTela.id.toString());
    formData.append('marca', modalEditarTela.marca);
    formData.append('tela', modalEditarTela.tela);
    formData.append('colorTela', modalEditarTela.colorTela);
    formData.append('codigoCierre', modalEditarTela.codigoCierre);
    formData.append('colorCierre', modalEditarTela.colorCierre);
    formData.append('codigoHilo', modalEditarTela.codigoHilo);
    formData.append('colorHilo', modalEditarTela.colorHilo);

    if (editFilesTela.telaImg) formData.append('telaImg', editFilesTela.telaImg);
    if (editFilesTela.cierreImg) formData.append('cierreImg', editFilesTela.cierreImg);
    if (editFilesTela.hiloImg) formData.append('hiloImg', editFilesTela.hiloImg);

    try {
      const res = await fetch(`/api/telas`, {
        method: 'PUT',
        body: formData,
      });

      if (res.ok) {
        setMensaje('¡Tela actualizada con éxito!');
        setModalEditarTela(null);
        setTelaSeleccionadaDetalle(null);
        setEditFilesTela({ telaImg: null, cierreImg: null, hiloImg: null });
        cargarDatos();
      } else {
        setMensaje('Error al actualizar la tela');
      }
    } catch (err) {
      console.error(err);
      setMensaje('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarTela = async () => {
    if (!modalEliminarTela) return;
    setLoading(true);
    setMensaje('');

    try {
      const res = await fetch(`/api/telas?id=${modalEliminarTela.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setMensaje('¡Tela eliminada con éxito!');
        setModalEliminarTela(null);
        setTelaSeleccionadaDetalle(null);
        cargarDatos();
      } else {
        setMensaje('Error al eliminar la tela');
      }
    } catch (err) {
      console.error(err);
      setMensaje('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUploadImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setMensaje('');

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const jsonContent = JSON.parse(event.target?.result as string);

        const res = await fetch('/api/importar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: jsonContent }),
        });

        const data = await res.json();
        if (res.ok) {
          setMensaje(`¡Éxito! ${data.message}`);
          cargarDatos();
        } else {
          setMensaje(`Error: ${data.error}`);
        }
      } catch (err) {
        setMensaje('El archivo seleccionado no es un JSON válido.');
      } finally {
        setLoading(false);
      }
    };

    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] flex font-sans text-slate-700 antialiased selection:bg-slate-500 selection:text-white">
      
      {/* Sidebar estilo Quixotic (Icon-only o minimalista redondeado) */}
      <aside className="w-20 bg-white border-r border-slate-200/85 flex flex-col items-center py-6 justify-between hidden md:flex shrink-0">
        <div className="flex flex-col items-center gap-8">
          {/* Logo Icon */}
          <div className="w-11 h-11 bg-slate-600 rounded-2xl flex items-center justify-center text-white shadow-md shadow-slate-600/20">
            <Icon icon="game-icons:rolled-cloth" className="text-2xl" />
          </div>

          {/* Icon Nav */}
          <nav className="flex flex-col gap-3">
            <button
              onClick={() => {
                setActiveTab('registrar');
                setCarpetaSeleccionada(null);
                setTelaSeleccionadaDetalle(null);
              }}
              title="Registrar"
              className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl transition-all ${
                activeTab === 'registrar'
                  ? 'bg-slate-600 text-white shadow-md shadow-slate-600/20'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
              }`}
            >
              <Icon icon="solar:pen-new-square-bold-duotone" />
            </button>

            <button
              onClick={() => {
                setActiveTab('view');
                setCarpetaSeleccionada(null);
                setTelaSeleccionadaDetalle(null);
              }}
              title="View / Carpetas"
              className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl transition-all ${
                activeTab === 'view'
                  ? 'bg-slate-600 text-white shadow-md shadow-slate-600/20'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
              }`}
            >
              <Icon icon="solar:folder-with-files-bold-duotone" />
            </button>

            <button
              onClick={() => {
                setActiveTab('importar');
                setCarpetaSeleccionada(null);
                setTelaSeleccionadaDetalle(null);
              }}
              title="Importar JSON"
              className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl transition-all ${
                activeTab === 'importar'
                  ? 'bg-slate-600 text-white shadow-md shadow-slate-600/20'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
              }`}
            >
              <Icon icon="solar:import-bold-duotone" />
            </button>
          </nav>
        </div>

        {/* Bottom icon settings/profile */}
        <div className="flex flex-col gap-3">
          <button 
            onClick={() => router.push('/')}
            title="Ir al Buscador"
            className="w-11 h-11 rounded-2xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 flex items-center justify-center text-xl transition"
          >
            <Icon icon="solar:arrow-left-linear" />
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Top Navbar Header */}
        <header className="h-20 bg-white border-b border-slate-200/85 px-6 md:px-10 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <span className="font-extrabold text-slate-900 text-xl tracking-tight flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-slate-600 inline-block"></span>
                Buscador de líneas de telas
              </span>
            </div>
            
            <div className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-500 pl-6 border-l border-slate-200">
              <button 
                onClick={() => { setActiveTab('registrar'); setCarpetaSeleccionada(null); setTelaSeleccionadaDetalle(null); }}
                className={`transition-colors hover:text-slate-900 ${activeTab === 'registrar' ? 'text-slate-900 font-semibold' : ''}`}
              >
                Dashboard
              </button>
              <button 
                onClick={() => { setActiveTab('view'); setCarpetaSeleccionada(null); setTelaSeleccionadaDetalle(null); }}
                className={`transition-colors hover:text-slate-900 ${activeTab === 'view' ? 'text-slate-900 font-semibold' : ''}`}
              >
                Líneas de telas
              </button>
              <button 
                onClick={() => { setActiveTab('importar'); setCarpetaSeleccionada(null); setTelaSeleccionadaDetalle(null); }}
                className={`transition-colors hover:text-slate-900 ${activeTab === 'importar' ? 'text-slate-900 font-semibold' : ''}`}
              >
                Documents
              </button>
            </div>
          </div>

          {/* Botón para regresar a la página principal */}
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-2xl text-sm font-semibold transition shadow-sm"
          >
            <span>Regresar a la página principal</span>
          </button>
        </header>

        {/* Content Section */}
        <div className="p-6 md:p-10 max-w-7xl mx-auto w-full space-y-8">
          
          {/* Welcome & Context Header Card */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white border border-slate-200/85 rounded-3xl p-6 md:p-8 shadow-sm">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                Panel de Administración
              </h1>
              <p className="text-xs md:text-sm text-slate-400 mt-1">
                {activeTab === 'registrar' && 'Panel de registro y administración rápida de líneas y especificaciones.'}
                {activeTab === 'view' && 'Gestión completa de carpetas, visualización detallada de componentes y archivos.'}
                {activeTab === 'importar' && 'Módulo de carga y procesamiento masivo de datos mediante archivos estructurados JSON.'}
              </p>
            </div>

            <div className="flex md:hidden gap-2 w-full bg-slate-100 p-1.5 rounded-2xl">
              <button
                onClick={() => { setActiveTab('registrar'); setCarpetaSeleccionada(null); setTelaSeleccionadaDetalle(null); }}
                className={`flex-1 py-2 text-xs font-semibold rounded-xl flex items-center justify-center gap-1 transition ${activeTab === 'registrar' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
              >
                Registrar
              </button>
              <button
                onClick={() => { setActiveTab('view'); setCarpetaSeleccionada(null); setTelaSeleccionadaDetalle(null); }}
                className={`flex-1 py-2 text-xs font-semibold rounded-xl flex items-center justify-center gap-1 transition ${activeTab === 'view' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
              >
                View
              </button>
              <button
                onClick={() => { setActiveTab('importar'); setCarpetaSeleccionada(null); setTelaSeleccionadaDetalle(null); }}
                className={`flex-1 py-2 text-xs font-semibold rounded-xl flex items-center justify-center gap-1 transition ${activeTab === 'importar' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
              >
                Importar
              </button>
            </div>
          </div>

          {/* System Messages Banner */}
          {mensaje && (
            <div className="p-4 rounded-2xl bg-slate-50 text-slate-800 text-sm font-medium border border-slate-200/60 flex items-center gap-3 shadow-sm animate-fadeIn">
              <Icon icon="solar:info-circle-bold-duotone" className="text-xl text-slate-600 shrink-0" />
              <span>{mensaje}</span>
            </div>
          )}

          {/* TAB 1: REGISTRAR */}
          {activeTab === 'registrar' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Columna Izquierda: Crear Marca */}
              <div className="bg-white border border-slate-200/85 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center text-xl">
                        <Icon icon="solar:tag-bold-duotone" />
                      </div>
                      <h2 className="text-base font-bold text-slate-900">1. Crear Línea</h2>
                    </div>
                    <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">Paso 1</span>
                  </div>

                  <form onSubmit={handleSubmitMarca} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">Nombre de la Marca</label>
                      <input 
                        type="text" 
                        name="marca" 
                        placeholder="Ej. JANE" 
                        value={formMarca.marca} 
                        onChange={handleMarcaChange} 
                        required 
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition" 
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-slate-600 hover:bg-slate-700 text-white py-3.5 rounded-2xl text-sm font-semibold shadow-md shadow-slate-600/20 transition flex items-center justify-center gap-2 mt-6"
                    >
                      {loading ? (
                        <>
                          <Icon icon="solar:spinner-bold-duotone" className="animate-spin text-lg" />
                          <span>Guardando...</span>
                        </>
                      ) : (
                        <span>Guardar Marca</span>
                      )}
                    </button>
                  </form>
                </div>
              </div>

              {/* Columna Derecha: Crear Telas (Ocupa 2 columnas en lg) */}
              <div className="lg:col-span-2 bg-white border border-slate-200/85 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center text-xl">
                        <Icon icon="game-icons:rolled-cloth" />
                      </div>
                      <h2 className="text-base font-bold text-slate-900">2. Crear Telas y Especificaciones</h2>
                    </div>
                    <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">Paso 2</span>
                  </div>

                  <div className="mb-6">
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">Seleccionar Marca Destino</label>
                    <select
                      value={marcaSeleccionada}
                      onChange={(e) => setMarcaSeleccionada(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition"
                    >
                      <option value="">Elige una marca registrada</option>
                      {marcasList.map((item) => {
                        const nombreMarcaOp = item.marca || item.nombre || '';
                        return (
                          <option key={item.id} value={nombreMarcaOp}>
                            {nombreMarcaOp}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {marcaSeleccionada ? (
                    <form onSubmit={handleSubmitTela} className="space-y-6">
                      <div className="p-3 bg-slate-50/60 rounded-2xl border border-slate-100 text-xs text-slate-800 flex items-center justify-between">
                        <span><strong className="font-bold">Marca seleccionada:</strong> {marcaSeleccionada}</span>
                        <span className="w-2 h-2 rounded-full bg-slate-500 animate-pulse"></span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Nombre de Tela</label>
                          <input type="text" name="tela" placeholder="Ej. Mezclilla" value={formTela.tela} onChange={handleTelaChange} required className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Color de Tela</label>
                          <input type="text" name="colorTela" placeholder="Ej. Azul Oscuro" value={formTela.colorTela} onChange={handleTelaChange} required className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Código de Cierre</label>
                          <input type="text" name="codigoCierre" placeholder="Ej. 0062" value={formTela.codigoCierre} onChange={handleTelaChange} required className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Color / Desc. Cierre</label>
                          <input type="text" name="colorCierre" placeholder="Ej. Azul Pizarra" value={formTela.colorCierre} onChange={handleTelaChange} required className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Código de Hilo</label>
                          <input type="text" name="codigoHilo" placeholder="Ej. Hilo 414" value={formTela.codigoHilo} onChange={handleTelaChange} required className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Color de Hilo</label>
                          <input type="text" name="colorHilo" placeholder="Ej. Azul" value={formTela.colorHilo} onChange={handleTelaChange} required className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" />
                        </div>
                      </div>

                      {/* File uploads grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Imagen Tela</label>
                          <label className="relative flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 hover:bg-slate-100/80 transition cursor-pointer group">
                            <div className="flex flex-col items-center justify-center p-2 text-center">
                              <Icon icon="solar:cloud-upload-bold-duotone" className="text-xl text-slate-600 mb-1 group-hover:scale-110 transition-transform" />
                              <p className="text-[11px] font-medium text-slate-600 truncate max-w-[140px]">
                                {filesTela.telaImg ? filesTela.telaImg.name : 'Subir foto'}
                              </p>
                            </div>
                            <input type="file" name="telaImg" accept="image/*" onChange={handleFilesTelaChange} required className="hidden" />
                          </label>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Imagen Cierre</label>
                          <label className="relative flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 hover:bg-slate-100/80 transition cursor-pointer group">
                            <div className="flex flex-col items-center justify-center p-2 text-center">
                              <Icon icon="solar:cloud-upload-bold-duotone" className="text-xl text-slate-600 mb-1 group-hover:scale-110 transition-transform" />
                              <p className="text-[11px] font-medium text-slate-600 truncate max-w-[140px]">
                                {filesTela.cierreImg ? filesTela.cierreImg.name : 'Subir foto'}
                              </p>
                            </div>
                            <input type="file" name="cierreImg" accept="image/*" onChange={handleFilesTelaChange} required className="hidden" />
                          </label>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Imagen Hilo</label>
                          <label className="relative flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 hover:bg-slate-100/80 transition cursor-pointer group">
                            <div className="flex flex-col items-center justify-center p-2 text-center">
                              <Icon icon="solar:cloud-upload-bold-duotone" className="text-xl text-slate-600 mb-1 group-hover:scale-110 transition-transform" />
                              <p className="text-[11px] font-medium text-slate-600 truncate max-w-[140px]">
                                {filesTela.hiloImg ? filesTela.hiloImg.name : 'Subir foto'}
                              </p>
                            </div>
                            <input type="file" name="hiloImg" accept="image/*" onChange={handleFilesTelaChange} required className="hidden" />
                          </label>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-2xl text-sm font-semibold shadow-md transition flex items-center justify-center gap-2 mt-6"
                      >
                        {loading ? (
                          <>
                            <Icon icon="solar:spinner-bold-duotone" className="animate-spin text-lg" />
                            <span>Guardando especificaciones...</span>
                          </>
                        ) : (
                          <span>Registrar Tela Completa</span>
                        )}
                      </button>
                    </form>
                  ) : (
                    <div className="text-center py-20 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                      <Icon icon="solar:cursor-bold-duotone" className="text-3xl mx-auto mb-2 text-slate-500/60" />
                      <p className="text-xs font-medium text-slate-500">Selecciona una marca arriba para habilitar el formulario de registro de telas.</p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: VIEW */}
          {activeTab === 'view' && (
            <div className="bg-white border border-slate-200/85 rounded-3xl p-6 md:p-8 shadow-sm">
              
              <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center text-xl">
                    <Icon icon="solar:folder-with-files-bold-duotone" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      {!carpetaSeleccionada 
                        ? 'Líneas de Tela Disponibles' 
                        : telaSeleccionadaDetalle 
                        ? `Detalle de Tela: ${telaSeleccionadaDetalle.tela}` 
                        : `Colección: ${carpetaSeleccionada}`}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">Exploración interactiva y administración de elementos</p>
                  </div>
                </div>

                {(carpetaSeleccionada || telaSeleccionadaDetalle) && (
                  <button
                    onClick={() => {
                      if (telaSeleccionadaDetalle) {
                        setTelaSeleccionadaDetalle(null);
                      } else {
                        setCarpetaSeleccionada(null);
                      }
                    }}
                    className="flex items-center gap-1.5 bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-xs font-semibold hover:bg-slate-200 transition"
                  >
                    <Icon icon="solar:arrow-left-linear" /> Volver
                  </button>
                )}
              </div>

              {/* Grid de Marcas (Carpetas) */}
              {!carpetaSeleccionada && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {marcasList.map((item) => {
                    const nombreMarca = item.marca || item.nombre || '';
                    const totalTelas = (telasList || []).filter(t => (t?.marca || '').toLowerCase() === nombreMarca.toLowerCase()).length;
                    return (
                      <div
                        key={item.id}
                        className="p-6 border border-slate-200/85 rounded-3xl bg-slate-50/50 hover:bg-white hover:shadow-lg hover:border-slate-500/30 transition-all duration-300 flex flex-col justify-between group"
                      >
                        <div 
                          onClick={() => setCarpetaSeleccionada(nombreMarca)}
                          className="flex items-center gap-4 cursor-pointer mb-4"
                        >
                          <div className="w-14 h-14 rounded-2xl bg-slate-100/80 text-slate-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shadow-sm">
                            <Icon icon="solar:folder-bold-duotone" />
                          </div>
                          <div className="overflow-hidden">
                            <h3 className="font-bold text-slate-900 text-base truncate">{nombreMarca}</h3>
                            <p className="text-xs font-medium text-slate-600 mt-1 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                              {totalTelas} telas registradas
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 text-xs">
                          <button
                            onClick={() => setModalEditarMarca(item)}
                            className="text-slate-500 hover:text-slate-900 font-semibold flex items-center gap-1 transition"
                          >
                            <Icon icon="solar:pen-bold-duotone" /> Editar nombre
                          </button>
                          <button
                            onClick={() => setModalEliminarMarca(item)}
                            className="text-red-500 hover:text-red-700 font-semibold flex items-center gap-1 transition"
                          >
                            <Icon icon="solar:trash-bin-trash-bold-duotone" /> Eliminar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {marcasList.length === 0 && (
                    <div className="col-span-full text-center py-20 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl">
                      <p className="text-sm font-medium">No hay líneas de tela registradas todavía.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Grid de Telas dentro de una Marca */}
              {carpetaSeleccionada && !telaSeleccionadaDetalle && (
                <div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {telasList
                      .filter(t => (t?.marca || '').toLowerCase() === carpetaSeleccionada.toLowerCase())
                      .map((tela) => (
                        <div
                          key={tela.id}
                          onClick={() => setTelaSeleccionadaDetalle(tela)}
                          className="border border-slate-200/85 rounded-3xl overflow-hidden bg-white hover:shadow-xl hover:border-slate-500/30 transition-all duration-300 cursor-pointer group flex flex-col"
                        >
                          <div className="h-52 bg-slate-100 relative overflow-hidden">
                            {tela.telaImg ? (
                              <img src={`/uploads/${tela.telaImg}`} alt={tela.tela} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">Sin imagen</div>
                            )}
                            <span className="absolute top-3 left-3 bg-slate-900/75 backdrop-blur-md text-white text-[11px] font-semibold px-3 py-1 rounded-full shadow-sm">
                              {tela.colorTela}
                            </span>
                          </div>
                          <div className="p-5 flex-1 flex flex-col justify-between">
                            <div>
                              <h4 className="font-bold text-slate-900 text-base mb-1">{tela.tela}</h4>
                              <p className="text-xs text-slate-400">Cierre: {tela.codigoCierre} • Hilo: {tela.codigoHilo}</p>
                            </div>
                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600 group-hover:translate-x-1 transition-transform">
                              <span>Ver especificaciones completas</span>
                              <Icon icon="solar:alt-arrow-right-linear" className="text-base" />
                            </div>
                          </div>
                        </div>
                      ))}
                    {telasList.filter(t => (t?.marca || '').toLowerCase() === carpetaSeleccionada.toLowerCase()).length === 0 && (
                      <div className="col-span-full text-center py-20 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl">
                        <p className="text-sm font-medium">No hay telas registradas en esta marca.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Detalle Individual de Tela */}
              {telaSeleccionadaDetalle && (
                <div className="space-y-8 animate-fadeIn">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* Tela Info Card */}
                    <div className="bg-slate-50/50 border border-slate-200/85 rounded-3xl p-6 flex flex-col items-center text-center">
                      <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">Componente Principal</span>
                      <div className="w-full h-56 rounded-2xl overflow-hidden bg-white border border-slate-200/80 mb-4 shadow-sm">
                        <img src={`/uploads/${telaSeleccionadaDetalle.telaImg}`} alt="Tela" className="w-full h-full object-cover" />
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{telaSeleccionadaDetalle.tela}</h3>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">Color: {telaSeleccionadaDetalle.colorTela}</p>
                    </div>

                    {/* Cierre Info Card */}
                    <div className="bg-slate-50/50 border border-slate-200/85 rounded-3xl p-6 flex flex-col items-center text-center">
                      <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">Cierre Asociado</span>
                      <div className="w-full h-56 rounded-2xl overflow-hidden bg-white border border-slate-200/80 mb-4 shadow-sm flex items-center justify-center">
                        {telaSeleccionadaDetalle.cierreImg ? (
                          <img src={`/uploads/${telaSeleccionadaDetalle.cierreImg}`} alt="Cierre" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xs text-slate-400">Sin imagen</span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900">Código: {telaSeleccionadaDetalle.codigoCierre}</h3>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">Color: {telaSeleccionadaDetalle.colorCierre}</p>
                    </div>

                    {/* Hilo Info Card */}
                    <div className="bg-slate-50/50 border border-slate-200/85 rounded-3xl p-6 flex flex-col items-center text-center">
                      <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">Hilo Asociado</span>
                      <div className="w-full h-56 rounded-2xl overflow-hidden bg-white border border-slate-200/80 mb-4 shadow-sm flex items-center justify-center">
                        {telaSeleccionadaDetalle.hiloImg ? (
                          <img src={`/uploads/${telaSeleccionadaDetalle.hiloImg}`} alt="Hilo" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xs text-slate-400">Sin imagen</span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900">Código: {telaSeleccionadaDetalle.codigoHilo}</h3>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">Color: {telaSeleccionadaDetalle.colorHilo}</p>
                    </div>

                  </div>

                  {/* Acciones de Edición/Eliminación de la Tela */}
                  <div className="flex items-center gap-4 pt-6 border-t border-slate-100">
                    <button
                      onClick={() => setModalEditarTela({
                        ...telaSeleccionadaDetalle,
                        tela: telaSeleccionadaDetalle.tela || '',
                        colorTela: telaSeleccionadaDetalle.colorTela || '',
                        codigoCierre: telaSeleccionadaDetalle.codigoCierre || '',
                        colorCierre: telaSeleccionadaDetalle.colorCierre || '',
                        codigoHilo: telaSeleccionadaDetalle.codigoHilo || '',
                        colorHilo: telaSeleccionadaDetalle.colorHilo || '',
                      })}
                      className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-2xl text-sm font-semibold transition flex items-center justify-center gap-2 shadow-md"
                    >
                      <Icon icon="solar:pen-bold-duotone" className="text-lg" />
                      <span>Editar Especificaciones de Tela</span>
                    </button>
                    <button
                      onClick={() => setModalEliminarTela(telaSeleccionadaDetalle)}
                      className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200/80 px-6 py-3.5 rounded-2xl text-sm font-semibold transition flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Icon icon="solar:trash-bin-trash-bold-duotone" className="text-lg" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 3: IMPORTAR */}
          {activeTab === 'importar' && (
            <div className="bg-white border border-slate-200/85 rounded-3xl p-6 md:p-8 shadow-sm">
              <div className="flex items-center gap-3 pb-6 mb-6 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center text-xl">
                  <Icon icon="solar:import-bold-duotone" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Importación Masiva de Datos JSON</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Sube archivos estructurados para automatizar registros</p>
                </div>
              </div>
              
              <p className="text-sm text-slate-600 mb-8 max-w-2xl leading-relaxed">
                Sube tu archivo JSON con la estructura completa. El sistema extraerá automáticamente las marcas y asociará las telas correspondientes en sus respectivos archivos de forma segura.
              </p>

              <label className="relative flex flex-col items-center justify-center w-full h-52 border-2 border-dashed border-slate-300 rounded-3xl bg-slate-50/50 hover:bg-slate-50 transition-all cursor-pointer group">
                <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100/80 text-slate-600 flex items-center justify-center text-3xl mb-3 group-hover:scale-110 transition-transform shadow-sm">
                    <Icon icon="solar:cloud-upload-bold-duotone" />
                  </div>
                  <p className="text-sm font-bold text-slate-800 mb-1">Haz clic para seleccionar tu archivo JSON</p>
                  <p className="text-xs text-slate-400">Se procesarán marcas y telas de forma automática</p>
                </div>
                <input 
                  type="file" 
                  accept=".json" 
                  onChange={handleFileUploadImport} 
                  disabled={loading}
                  className="hidden" 
                />
              </label>

              {loading && (
                <div className="flex items-center justify-center gap-3 mt-6 text-slate-700 text-sm font-semibold bg-slate-50 p-4 rounded-2xl border border-slate-100 animate-pulse">
                  <Icon icon="solar:spinner-bold-duotone" className="animate-spin text-xl text-slate-600" />
                  <span>Procesando e importando información al sistema...</span>
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      {/* MODAL EDITAR MARCA */}
      {modalEditarMarca && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl animate-fadeIn">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Editar Línea (Marca)</h3>
            <p className="text-xs text-slate-400 mb-6">Modifica el nombre oficial de la línea de tela.</p>
            
            <form onSubmit={handleActualizarMarca} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">Nombre de la Marca</label>
                <input 
                  type="text" 
                  value={modalEditarMarca.marca || modalEditarMarca.nombre || ''} 
                  onChange={(e) => setModalEditarMarca({ ...modalEditarMarca, marca: e.target.value, nombre: undefined })} 
                  required 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" 
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalEditarMarca(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-2xl text-sm font-semibold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-3 rounded-2xl text-sm font-semibold transition shadow-md shadow-slate-600/20"
                >
                  {loading ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ELIMINAR MARCA */}
      {modalEliminarMarca && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl text-center animate-fadeIn">
            <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center text-3xl mx-auto mb-4 shadow-sm">
              <Icon icon="solar:danger-triangle-bold-duotone" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">¿Eliminar línea "{modalEliminarMarca.marca || modalEliminarMarca.nombre}"?</h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">Esta acción no se puede deshacer y afectará permanentemente a las telas y componentes asociados.</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setModalEliminarMarca(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-2xl text-sm font-semibold transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleEliminarMarca}
                disabled={loading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-2xl text-sm font-semibold transition shadow-md shadow-red-600/20"
              >
                {loading ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDITAR TELA */}
      {modalEditarTela && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto animate-fadeIn">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Editar Especificaciones de Tela</h3>
            <p className="text-xs text-slate-400 mb-6">Actualiza los datos y archivos multimedia requeridos.</p>

            <form onSubmit={handleActualizarTela} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nombre de Tela</label>
                <input 
                  type="text" 
                  value={modalEditarTela.tela} 
                  onChange={(e) => setModalEditarTela({ ...modalEditarTela, tela: e.target.value })} 
                  required 
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Color de Tela</label>
                <input 
                  type="text" 
                  value={modalEditarTela.colorTela} 
                  onChange={(e) => setModalEditarTela({ ...modalEditarTela, colorTela: e.target.value })} 
                  required 
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Código de Cierre</label>
                <input 
                  type="text" 
                  value={modalEditarTela.codigoCierre} 
                  onChange={(e) => setModalEditarTela({ ...modalEditarTela, codigoCierre: e.target.value })} 
                  required 
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Color / Desc. Cierre</label>
                <input 
                  type="text" 
                  value={modalEditarTela.colorCierre} 
                  onChange={(e) => setModalEditarTela({ ...modalEditarTela, colorCierre: e.target.value })} 
                  required 
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Código de Hilo</label>
                <input 
                  type="text" 
                  value={modalEditarTela.codigoHilo} 
                  onChange={(e) => setModalEditarTela({ ...modalEditarTela, codigoHilo: e.target.value })} 
                  required 
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Color de Hilo</label>
                <input 
                  type="text" 
                  value={modalEditarTela.colorHilo} 
                  onChange={(e) => setModalEditarTela({ ...modalEditarTela, colorHilo: e.target.value })} 
                  required 
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/20" 
                />
              </div>

              <div className="pt-2 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Nueva Imagen de Tela (Opcional)</label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => e.target.files && setEditFilesTela({ ...editFilesTela, telaImg: e.target.files[0] })} 
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100 transition cursor-pointer" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Nueva Imagen de Cierre (Opcional)</label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => e.target.files && setEditFilesTela({ ...editFilesTela, cierreImg: e.target.files[0] })} 
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100 transition cursor-pointer" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Nueva Imagen de Hilo (Opcional)</label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => e.target.files && setEditFilesTela({ ...editFilesTela, hiloImg: e.target.files[0] })} 
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100 transition cursor-pointer" 
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setModalEditarTela(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-2xl text-sm font-semibold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-3 rounded-2xl text-sm font-semibold transition shadow-md shadow-slate-600/20"
                >
                  {loading ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ELIMINAR TELA */}
      {modalEliminarTela && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl text-center animate-fadeIn">
            <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center text-3xl mx-auto mb-4 shadow-sm">
              <Icon icon="solar:danger-triangle-bold-duotone" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">¿Eliminar la tela "{modalEliminarTela.tela}"?</h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">Esta acción borrará permanentemente todos los datos y especificaciones multimedia asociadas.</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setModalEliminarTela(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-2xl text-sm font-semibold transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleEliminarTela}
                disabled={loading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-2xl text-sm font-semibold transition shadow-md shadow-red-600/20"
              >
                {loading ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}