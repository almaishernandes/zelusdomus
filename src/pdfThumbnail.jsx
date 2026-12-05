import React, { useEffect, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

// Gera uma imagem (dataURL) da primeira página do PDF, para servir de capa
// nos cards de e-books/apostilas. Resultado fica em cache por URL do arquivo.
const cache = new Map();

export async function gerarCapaPdf(url, largura = 160) {
  if (cache.has(url)) return cache.get(url);

  const promessa = (async () => {
    const resposta = await fetch(url);
    if (!resposta.ok) throw new Error(`Falha ao baixar PDF (${resposta.status})`);
    const dados = await resposta.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: dados }).promise;
    const pagina = await pdf.getPage(1);
    const viewportBase = pagina.getViewport({ scale: 1 });
    const escala = largura / viewportBase.width;
    const viewport = pagina.getViewport({ scale: escala });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const contexto = canvas.getContext('2d');
    await pagina.render({ canvasContext: contexto, viewport }).promise;
    return canvas.toDataURL('image/png');
  })();

  cache.set(url, promessa);
  try {
    return await promessa;
  } catch (err) {
    cache.delete(url);
    throw err;
  }
}

// Capa do e-book/apostila: mostra a 1ª página do PDF; enquanto carrega (ou se
// falhar), mantém o ícone de arquivo como fallback.
export function CapaEbook({ url, fallback, style }) {
  const [imagem, setImagem] = useState(null);

  useEffect(() => {
    let cancelado = false;
    setImagem(null);
    gerarCapaPdf(url).then(dataUrl => { if (!cancelado) setImagem(dataUrl); }).catch(err => console.error('Erro ao gerar capa do PDF:', err));
    return () => { cancelado = true; };
  }, [url]);

  if (!imagem) return fallback;
  return <img src={imagem} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', ...style }} />;
}
