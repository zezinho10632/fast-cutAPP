import React, { useState } from 'react';
import { Image } from 'react-native';
import { getUploadsBaseUrl } from '../config/api';

const BarbershopPhoto = ({ photo, style }) => {
  const baseUrl = getUploadsBaseUrl();

  const buildUri = (path) => {
    if (!path) return baseUrl;
    // Se já for absoluto, usa direto
    if (/^https?:\/\//i.test(path)) return path;
    // Normaliza separadores e garante barra inicial
    let normalized = String(path).replace(/\\+/g, '/');
    if (!normalized.startsWith('/')) normalized = `/${normalized}`;
    return `${baseUrl}${normalized}`;
  };

  const [uri, setUri] = useState(buildUri(photo.urlFoto));

  const handleError = () => {
    // Fallback para um ícone local
    // No web, o bundler resolve automaticamente o require
    // No mobile, o require também funciona
    try {
      const fallback = Image.resolveAssetSource(require('../assets/icon.png')).uri;
      setUri(fallback);
    } catch (e) {
      // Como último recurso, mantém a URI atual
    }
  };

  return (
    <Image
      source={{ uri }}
      resizeMode="cover"
      onError={handleError}
      style={style}
    />
  );
};

export default BarbershopPhoto;