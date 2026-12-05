import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { FileText, Eye } from 'lucide-react';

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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {ebooks.map(item => (
                <a key={item.id} href={urlPublicaEbook(item.arquivo_path)} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.7rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, textDecoration: 'none', color: '#1e293b', fontSize: '0.88rem', fontWeight: 600 }}>
                  <FileText size={16} color="#dc2626" style={{ flex: 'none' }} />
                  <span style={{ flex: 1 }}>{item.titulo}</span>
                  <Eye size={14} color="#64748b" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
