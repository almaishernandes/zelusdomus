import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { FileText, Eye } from 'lucide-react';
import { CapaEbook } from './pdfThumbnail';

export function FormacaoModule() {
  const [ebooks, setEbooks] = useState([]);
  const [loadingEbooks, setLoadingEbooks] = useState(true);

  useEffect(() => {
    carregarEbooks();
  }, []);

  const carregarEbooks = async () => {
    try {
      setLoadingEbooks(true);
      const { data } = await supabase.from('ebooks').select('*').order('created_at', { ascending: false });
      setEbooks(data || []);
    } finally {
      setLoadingEbooks(false);
    }
  };

  const urlPublicaEbook = (arquivo_path) => supabase.storage.from('ebooks').getPublicUrl(arquivo_path).data.publicUrl;

  const secaoStyle = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, overflow: 'hidden', marginBottom: '1.2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' };
  const tituloStyle = { display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#1e293b', color: '#fff', fontWeight: 800, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em', padding: '0.65rem 1rem' };
  const corpoStyle = { padding: '0.9rem' };

  return (
    <div className="grid-container" style={{ padding: '1rem 1.2rem 2rem', display: 'flex', flexDirection: 'column', maxHeight: 'none', overflow: 'visible' }}>
      <div style={secaoStyle}>
        <div style={tituloStyle}>E-Books e Apostilas</div>
        <div style={corpoStyle}>
          {loadingEbooks ? (
            <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>Carregando...</p>
          ) : ebooks.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 0 }}>Nenhum e-book/apostila disponível ainda.</p>
          ) : (
            <div className="ebook-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '1.1rem' }}>
              {ebooks.map(item => (
                <a key={item.id} href={urlPublicaEbook(item.arquivo_path)} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'flex', flexDirection: 'column', height: 300, borderRadius: 10, overflow: 'hidden', textDecoration: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.12)', transition: 'transform 0.15s, box-shadow 0.15s' }}
                  onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.18)'; }}
                  onMouseOut={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.12)'; }}>
                  <div style={{ width: '100%', height: 190, flex: 'none', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    <CapaEbook url={urlPublicaEbook(item.arquivo_path)} fallback={<FileText size={40} color="#dc2626" />} style={{ objectFit: 'contain' }} />
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#1e293b', color: '#fff', padding: '0.7rem 0.9rem 0.9rem' }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 800, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.titulo}</div>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', color: '#cbd5e1' }}><Eye size={12} /> Abrir</span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
