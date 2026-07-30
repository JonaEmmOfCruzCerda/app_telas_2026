'use client';

import { useState, useEffect } from "react";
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

export default function HomePage() {
  const [marcas, setMarcas] = useState<MarcaItem[]>([]);
  const [telas, setTelas] = useState<TelaItem[]>([]);
  const [marcaSeleccionada, setMarcaSeleccionada] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading] = useState(true);

  // Estado para la segunda fase: ID de la tela seleccionada para ver su detalle expandido (estilo Amazon)
  const [telaDetalleId, setTelaDetalleId] = useState<number | null>(null);
  
  // Estado para la miniatura activa en la vista de detalle estilo Amazon
  const [detalleImagenActiva, setDetalleImagenActiva] = useState<'tela' | 'cierre' | 'hilo'>('tela');
  const [modalImg, setModalImg] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/marcas').then((res) => res.json()),
      fetch('/api/telas').then((res) => res.json())
    ])
      .then(([marcasData, telasData]) => {
        if (Array.isArray(marcasData)) setMarcas(marcasData);
        if (Array.isArray(telasData)) setTelas(telasData);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error al cargar datos:', err);
        setLoading(false);
      });
  }, []);

  const marcasFiltradas = marcas.filter((item) => {
    const nombreMarca = item.marca || item.nombre || '';
    return nombreMarca.toLowerCase().includes(busqueda.toLowerCase());
  });

  const telasDeMarcaSeleccionada = telas.filter(
    (item) =>
      marcaSeleccionada &&
      (item?.marca || '').toLowerCase() === marcaSeleccionada.toLowerCase() &&
      (
        (item?.tela || '').toLowerCase().includes(busqueda.toLowerCase()) ||
        (item?.colorTela || '').toLowerCase().includes(busqueda.toLowerCase()) ||
        (item?.codigoCierre || '').toLowerCase().includes(busqueda.toLowerCase()) ||
        (item?.codigoHilo || '').toLowerCase().includes(busqueda.toLowerCase())
      )
  );

  const isCenteredSearch = !marcaSeleccionada && !busqueda.trim();

  // Encontrar el objeto completo de la tela en modo detalle
  const telaSeleccionadaObj = telas.find((t) => t.id === telaDetalleId);

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-12 flex flex-col justify-between">
      <div className="max-w-7xl mx-auto w-full flex-1">
        
        {/* Header Superior */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div></div>
          <div className="flex items-center gap-2 ml-auto">
            {telaDetalleId ? (
              <button
                onClick={() => setTelaDetalleId(null)}
                className="flex items-center gap-1 bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-medium shadow-sm hover:bg-slate-300 transition"
              >
                <Icon icon="solar:arrow-left-linear" className="text-lg"/>
                Volver a la lista
              </button>
            ) : marcaSeleccionada && (
              <button
                onClick={() => {
                  setMarcaSeleccionada(null);
                  setBusqueda('');
                }}
                className="flex items-center gap-1 bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-medium shadow-sm hover:bg-slate-300 transition"
              >
                <Icon icon="solar:arrow-left-linear" className="text-lg"/>
                Volver a Marcas
              </button>
            )}
            <a href="/admin" className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-medium shadow-sm hover:bg-slate-50 transition">
              <Icon icon="solar:lock-bold-duotone" className="text-lg"/>
              Acceso Admin
            </a>
          </div>
        </header>

        {/* Buscador Dinámico (Oculto si estamos en la fase 2 de detalle) */}
        {!telaDetalleId && (
          <div className={`transition-all duration-500 ease-in-out ${isCenteredSearch ? 'my-24 md:my-32 flex flex-col items-center' : 'mb-8'}`}>
            {isCenteredSearch && (
              <div className="text-center mb-6 animate-fade-in flex flex-col items-center">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-2">
                  <Icon icon="game-icons:rolled-cloth" className="text-3xl text-slate-700"/>
                  <Icon icon="hugeicons:thread" className="text-3xl text-slate-700"/>
                  <Icon icon="game-icons:zipper" className="text-3xl text-slate-700"/>
                </div>
                <h2 className="text-4xl font-black text-slate-800 tracking-tight">¿Qué línea estás buscando?</h2>
                <p className="text-slate-400 mt-2 text-sm">Escribe el nombre de la marca o selecciona una de abajo</p>
              </div>
            )}
            
            <div className={`relative w-full ${isCenteredSearch ? 'max-w-2xl' : ''}`}>
              <Icon icon="solar:magnifer-line-duotone" className={`absolute text-slate-400 text-xl ${isCenteredSearch ? 'left-5 top-4.5 text-2xl' : 'left-4 top-4'}`}/>
              <input 
                type="text" 
                placeholder={marcaSeleccionada ? "Buscar por nombre de tela, color o código..." : "Buscar marca por nombre..."} 
                value={busqueda} 
                onChange={(e) => setBusqueda(e.target.value)} 
                className={`w-full bg-white border border-slate-200 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-400 text-slate-700 transition-all ${
                  isCenteredSearch 
                    ? 'pl-14 pr-6 py-4 text-lg shadow-md hover:shadow-lg' 
                    : 'pl-12 pr-4 py-3.5 text-base rounded-2xl'
                }`}
              />
              {busqueda && (
                <button 
                  onClick={() => setBusqueda('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-full transition"
                >
                  <Icon icon="solar:close-circle-bold" className="text-lg" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Contenido / Cards */}
        {loading ? (
          <div className="text-center py-20 text-slate-400">
            <Icon icon="solar:spinner-bold-duotone" className="text-4xl mx-auto mb-2 animate-spin text-slate-600"/>
            <p>Cargando información...</p>
          </div>
        ) : telaDetalleId && telaSeleccionadaObj ? (
          
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-10 shadow-sm animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Columna Izquierda: Galería Tipo Amazon (Miniaturas verticales + Imagen Grande) */}
              <div className="lg:col-span-7 flex flex-col md:flex-row gap-4">
                {/* Selector de miniaturas vertical */}
                <div className="flex md:flex-col gap-3 justify-center order-2 md:order-1">
                  {/* Miniatura Tela */}
                  {telaSeleccionadaObj.telaImg && (
                    <button
                      onClick={() => setDetalleImagenActiva('tela')}
                      className={`w-16 h-16 rounded-xl border-2 overflow-hidden bg-slate-50 transition-all ${
                        detalleImagenActiva === 'tela' ? 'border-slate-800 ring-2 ring-slate-800/20' : 'border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <img src={`/uploads/${telaSeleccionadaObj.telaImg}`} alt="Tela" className="w-full h-full object-cover" />
                    </button>
                  )}
                  {/* Miniatura Cierre */}
                  {telaSeleccionadaObj.cierreImg && (
                    <button
                      onClick={() => setDetalleImagenActiva('cierre')}
                      className={`w-16 h-16 rounded-xl border-2 overflow-hidden bg-slate-50 transition-all ${
                        detalleImagenActiva === 'cierre' ? 'border-slate-800 ring-2 ring-slate-800/20' : 'border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <img src={`/uploads/${telaSeleccionadaObj.cierreImg}`} alt="Cierre" className="w-full h-full object-cover" />
                    </button>
                  )}
                  {/* Miniatura Hilo */}
                  {telaSeleccionadaObj.hiloImg && (
                    <button
                      onClick={() => setDetalleImagenActiva('hilo')}
                      className={`w-16 h-16 rounded-xl border-2 overflow-hidden bg-slate-50 transition-all ${
                        detalleImagenActiva === 'hilo' ? 'border-slate-800 ring-2 ring-slate-800/20' : 'border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <img src={`/uploads/${telaSeleccionadaObj.hiloImg}`} alt="Hilo" className="w-full h-full object-cover" />
                    </button>
                  )}
                </div>

                {/* Imagen Principal en Grande */}
                <div 
                  onClick={() => {
                    const imgToZoom = detalleImagenActiva === 'cierre' ? telaSeleccionadaObj.cierreImg : detalleImagenActiva === 'hilo' ? telaSeleccionadaObj.hiloImg : telaSeleccionadaObj.telaImg;
                    if (imgToZoom) setModalImg(imgToZoom);
                  }}
                  className="flex-1 h-[350px] md:h-[450px] bg-slate-100 rounded-2xl overflow-hidden relative cursor-pointer group order-1 md:order-2 flex items-center justify-center border border-slate-100"
                >
                  {(() => {
                    const currentImg = detalleImagenActiva === 'cierre' ? telaSeleccionadaObj.cierreImg : detalleImagenActiva === 'hilo' ? telaSeleccionadaObj.hiloImg : telaSeleccionadaObj.telaImg;
                    return currentImg ? (
                      <>
                        <img 
                          src={`/uploads/${currentImg}`} 
                          alt="Vista ampliada" 
                          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105" 
                        />
                        <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="bg-white/90 backdrop-blur-sm text-slate-800 text-xs font-bold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                            <Icon icon="solar:magnifer-zoom-in-bold-duotone" className="text-base" /> Click para ampliar
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="text-slate-400">Sin imagen disponible</div>
                    );
                  })()}
                  <span className="absolute top-4 left-4 bg-slate-800 text-white text-xs px-3 py-1 rounded-full font-semibold shadow-sm">
                    {detalleImagenActiva === 'tela' ? 'Vista de Tela' : detalleImagenActiva === 'cierre' ? 'Vista de Cierre' : 'Vista de Hilo'}
                  </span>
                </div>
              </div>

              {/* Columna Derecha: Especificaciones de Cierres e Hilos */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-slate-100 text-slate-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                      {telaSeleccionadaObj.marca}
                    </span>
                  </div>
                  <h1 className="text-3xl font-black text-slate-800 mb-1">
                    {telaSeleccionadaObj.tela}
                  </h1>
                  <p className="text-sm text-slate-500 mb-6 pb-4 border-b border-slate-100">
                    Color de la tela: <span className="font-semibold text-slate-700">{telaSeleccionadaObj.colorTela}</span>
                  </p>

                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">
                    Especificaciones
                  </h3>

                  <div className="space-y-4">
                    {/* Especificación Cierre */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center gap-4">
                      {telaSeleccionadaObj.cierreImg && (
                        <img src={`/uploads/${telaSeleccionadaObj.cierreImg}`} alt="Cierre" className="w-14 h-14 object-cover rounded-xl border border-slate-200 bg-white" />
                      )}
                      <div>
                        <span className="text-xs font-bold text-slate-400">CIERRE</span>
                        <p className="font-bold text-slate-800 text-base">Código: {telaSeleccionadaObj.codigoCierre}</p>
                        <p className="text-xs text-slate-600">Color: <span className="font-medium">{telaSeleccionadaObj.colorCierre}</span></p>
                      </div>
                    </div>

                    {/* Especificación Hilo */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center gap-4">
                      {telaSeleccionadaObj.hiloImg && (
                        <img src={`/uploads/${telaSeleccionadaObj.hiloImg}`} alt="Hilo" className="w-14 h-14 object-cover rounded-xl border border-slate-200 bg-white" />
                      )}
                      <div>
                        <span className="text-xs font-bold text-slate-400">HILO</span>
                        <p className="font-bold text-slate-800 text-base">Código: {telaSeleccionadaObj.codigoHilo}</p>
                        <p className="text-xs text-slate-600">Color: <span className="font-medium">{telaSeleccionadaObj.colorHilo}</span></p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => setTelaDetalleId(null)}
                    className="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-3 rounded-xl transition shadow-sm flex items-center justify-center gap-2"
                  >
                    <Icon icon="solar:arrow-left-linear" className="text-lg" />
                    Regresar al catálogo
                  </button>
                </div>
              </div>

            </div>
          </div>
        ) : !marcaSeleccionada ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {marcasFiltradas.map((item) => {
              const nombreMarca = item.marca || item.nombre || '';
              return (
                <div 
                  key={item.id} 
                  onClick={() => {
                    setMarcaSeleccionada(nombreMarca);
                    setBusqueda('');
                  }}
                  className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 group-hover:bg-slate-800 group-hover:text-white transition">
                      <Icon icon="solar:tag-bold-duotone" className="text-2xl" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 group-hover:text-slate-600 transition">
                        {nombreMarca}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">Haz clic para ver telas</p>
                    </div>
                  </div>
                  <Icon icon="solar:alt-arrow-right-linear" className="text-slate-400 text-xl group-hover:translate-x-1 transition-transform" />
                </div>
              );
            })}
          </div>
        ) : (
          /* ==========================================
             FASE 1: CARD SIMPLIFICADA (Imagen, Nombre y Color)
             ========================================== */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {telasDeMarcaSeleccionada.map((item) => {
              return (
                <div 
                  key={item.id} 
                  onClick={() => {
                    setTelaDetalleId(item.id);
                    setDetalleImagenActiva('tela');
                  }}
                  className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col hover:shadow-md hover:border-slate-300 transition-all cursor-pointer group"
                >
                  {/* Imagen de la tela */}
                  <div className="relative h-56 bg-slate-100 overflow-hidden">
                    {item.telaImg ? (
                      <img 
                        src={`/uploads/${item.telaImg}`} 
                        alt={item.tela} 
                        className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-105" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">Sin imagen</div>
                    )}
                    <span className="absolute top-3 left-3 bg-slate-800 text-white text-xs px-3 py-1 rounded-full font-semibold shadow-sm">
                      {item.marca}
                    </span>
                  </div>

                  {/* Información básica: Nombre y Color */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 mb-1 group-hover:text-slate-600 transition">
                        {item.tela}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Color: <span className="font-medium text-slate-700">{item.colorTela}</span>
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700">
                      <span className="flex items-center gap-1 text-slate-500 group-hover:text-slate-800 transition">
                        <Icon icon="solar:eye-bold-duotone" className="text-base" /> Ver detalles y avios
                      </span>
                      <Icon icon="solar:alt-arrow-right-linear" className="text-slate-400 text-base group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal para Zoom de Imagen */}
        {modalImg && (
          <div 
            onClick={() => setModalImg(null)}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div 
              onClick={(e) => e.stopPropagation()} 
              className="relative max-w-4xl w-full max-h-[90vh] bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between p-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                  <Icon icon="solar:gallery-bold-duotone" className="text-slate-600 text-xl" />
                  Vista detallada
                </h3>
                <button
                  onClick={() => setModalImg(null)}
                  className="w-9 h-9 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full flex items-center justify-center transition"
                >
                  <Icon icon="solar:close-circle-bold-duotone" className="text-xl" />
                </button>
              </div>

              <div className="p-6 bg-slate-900 flex items-center justify-center overflow-auto max-h-[75vh]">
                <img 
                  src={`/uploads/${modalImg}`} 
                  alt="Zoom completo" 
                  className="max-w-full max-h-[70vh] object-contain transition-transform duration-300 hover:scale-125 cursor-zoom-in rounded-xl shadow-lg" 
                />
              </div>

              <div className="p-4 bg-white border-t border-slate-100 text-center text-xs text-slate-500">
                Pasa el cursor o haz zoom sobre la imagen para inspeccionar los detalles a fondo. Haz clic fuera para cerrar.
              </div>
            </div>
          </div>
        )}

        {!loading && !marcaSeleccionada && marcasFiltradas.length === 0 && (
          <div className="text-center py-16 bg-white border border-slate-200 rounded-3xl shadow-sm">
            <Icon icon="solar:box-minimalistic-bold-duotone" className="text-5xl text-slate-400 mx-auto mb-3"/>
            <h3 className="text-lg font-semibold text-slate-700">No se encontraron líneas</h3>
            <p className="text-sm text-slate-400 mt-1">Intenta buscando con otro nombre</p>
          </div>
        )}

        {!loading && marcaSeleccionada && !telaDetalleId && telasDeMarcaSeleccionada.length === 0 && (
          <div className="text-center py-16 bg-white border border-slate-200 rounded-3xl shadow-sm">
            <Icon icon="solar:box-minimalistic-bold-duotone" className="text-5xl text-slate-400 mx-auto mb-3"/>
            <h3 className="text-lg font-semibold text-slate-700">No se encontraron telas para esta marca</h3>
            <p className="text-sm text-slate-400 mt-1">Intenta buscando con otro término o código</p>
          </div>
        )}

      </div>
    </main>
  );
}