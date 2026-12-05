import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabaseClient';
import { useAuth } from './AuthContext';
import { Trash2, Edit2, AlertCircle, Loader, Eye, FileText, Upload, X } from 'lucide-react';
import { CapaEbook } from './pdfThumbnail';

export function FormacaoAdminModule() {
  const { user } = useAuth();
  const [error, setError] = useState(null);

  const [ebooks, setEbooks] = useState([]);
  const [loadingEbooks, setLoadingEbooks] = useState(true);
  const [enviandoEbook, setEnviandoEbook] = useState(false);
  const inputEbookRef = useRef(null);

  useEffect(() => {
    carregarEbooks();
  }, []);

  const carregarEbooks = async () => {
    try {
      setLoadingEbooks(true);
      const { data, error: err } = await supabase.from('ebooks').select('*').order('created_at', { ascending: false });
      if (err) throw err;
      setEbooks(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingEbooks(false);
    }
  };

  const urlPublicaEbook = (arquivo_path) => supabase.storage.from('ebooks').getPublicUrl(arquivo_path).data.publicUrl;

  const handleSelecionarPdf = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    if (arquivo.type !== 'application/pdf' && !arquivo.name.toLowerCase().endsWith('.pdf')) {
      setError('Selecione um arquivo em PDF');
      return;
    }
    setEnviandoEbook(true);
    try {
      const caminho = `${Date.now()}-${arquivo.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const { error: errUpload } = await supabase.storage.from('ebooks').upload(caminho, arquivo, { contentType: 'application/pdf' });
      if (errUpload) throw errUpload;
      const titulo = arquivo.name.replace(/\.pdf$/i, '');
      const { error: errInsert } = await supabase.from('ebooks').insert({
        titulo, arquivo_nome: arquivo.name, arquivo_path: caminho, tamanho: arquivo.size, created_by: user.id
      });
      if (errInsert) throw errInsert;
      await carregarEbooks();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviandoEbook(false);
    }
  };

  const renomearEbook = async (item) => {
    const novoTitulo = window.prompt('Título do e-book/apostila:', item.titulo);
    if (novoTitulo === null || !novoTitulo.trim() || novoTitulo.trim() === item.titulo) return;
    try {
      const { error: err } = await supabase.from('ebooks').update({ titulo: novoTitulo.trim() }).eq('id', item.id);
      if (err) throw err;
      await carregarEbooks();
    } catch (err) {
      setError(err.message);
    }
  };

  const excluirEbook = async (item) => {
    if (!window.confirm(`Excluir "${item.titulo}"?`)) return;
    try {
      await supabase.storage.from('ebooks').remove([item.arquivo_path]);
      const { error: err } = await supabase.from('ebooks').delete().eq('id', item.id);
      if (err) throw err;
      await carregarEbooks();
    } catch (err) {
      setError(err.message);
    }
  };

  const fmtTamanho = (bytes) => {
    if (!bytes) return '';
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`;
  };

  const btn = (bg) => ({ background: bg, color: '#fff', border: 'none', padding: '0.25rem 0.4rem', borderRadius: 3, cursor: 'pointer', display: 'inline-flex' });

  return (
    <div className="grid-container" style={{ padding: 0 }}>
      {error && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '0.6rem 0.9rem', display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
          <AlertCircle size={16} style={{ flex: 'none' }} />
          <span style={{ fontSize: '0.85rem' }}>{error}</span>
          <button onClick={() => setError(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#991b1b' }}><X size={14} /></button>
        </div>
      )}

      <div style={{ padding: '1rem' }}>
        <input type="file" accept="application/pdf" ref={inputEbookRef} onChange={handleSelecionarPdf} style={{ display: 'none' }} />
        <button onClick={() => inputEbookRef.current?.click()} disabled={enviandoEbook}
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#16a34a', color: '#fff', border: 'none', padding: '0.6rem 1rem', borderRadius: 6, cursor: enviandoEbook ? 'wait' : 'pointer', fontWeight: 700, fontSize: '0.85rem', marginBottom: '1rem' }}>
          {enviandoEbook ? <Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Upload size={14} />}
          {enviandoEbook ? 'Enviando...' : 'Importar PDF (explorar arquivos)'}
        </button>

        {loadingEbooks ? (
          <p style={{ color: '#64748b', fontSize: '0.85rem' }}>Carregando...</p>
        ) : ebooks.length === 0 ? (
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center', padding: '1.5rem' }}>Nenhum e-book/apostila importado ainda.</p>
        ) : (
          <div className="ebook-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '1.1rem' }}>
            {ebooks.map(item => (
              <div key={item.id} style={{ display: 'flex', flexDirection: 'column', height: 330, borderRadius: 10, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
                <div style={{ width: '100%', height: 190, flex: 'none', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  <CapaEbook url={urlPublicaEbook(item.arquivo_path)} fallback={<FileText size={40} color="#dc2626" />} style={{ objectFit: 'contain' }} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#1e293b', color: '#fff', padding: '0.7rem 0.9rem 0.9rem' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.titulo}</div>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '0.5rem' }}>{fmtTamanho(item.tamanho)}</div>
                    <div style={{ display: 'flex', gap: '0.3rem' }}>
                      <a href={urlPublicaEbook(item.arquivo_path)} target="_blank" rel="noopener noreferrer" title="Abrir" style={{ ...btn('#0ea5e9'), textDecoration: 'none' }}><Eye size={14} /></a>
                      <button onClick={() => renomearEbook(item)} title="Renomear" style={btn('#3b82f6')}><Edit2 size={14} /></button>
                      <button onClick={() => excluirEbook(item)} title="Excluir" style={btn('#dc2626')}><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
