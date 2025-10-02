import React, { useState } from 'react';
import heic2any from 'heic2any';

import ExifReader from 'exifreader';

const ImageUploader = () => {
  const [coordinates, setCoordinates] = useState(null);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleImageUpload = async (event) => {
    let file = event.target.files[0];
    if (!file) return;

    // Сброс состояния
    setError('');
    setCoordinates(null);
    setIsLoading(true);
    setImagePreview(null);

    try {
      // Предварительный просмотр изображения (конвертируем, если HEIC)
      if (file.type === 'image/heic' || file.type === 'image/heif' || file.name.toLowerCase().endsWith('.heic')) {
        const convertedBlob = await heic2any({
          blob: file,
          toType: "image/jpeg",
          quality: 0.9,
        });
        setImagePreview(URL.createObjectURL(convertedBlob));
      } else {
        setImagePreview(URL.createObjectURL(file));
      }

      // Используем ExifReader для извлечения данных напрямую из файла
      const tags = await ExifReader.load(file);
      const latTag = tags['GPSLatitude'];
      const lonTag = tags['GPSLongitude'];

      if (latTag && lonTag) {
        // Координаты уже в нужном формате (десятичные градусы)
        const latitude = latTag.description;
        const longitude = lonTag.description;
        setCoordinates({
          latitude: latitude.toFixed(6),
          longitude: longitude.toFixed(6),
        });
      } else {
        setError('GPS-данные в этом файле не найдены.');
      }
      setIsLoading(false);

    } catch (e) {
      console.error(e);
      setError('Не удалось обработать файл. Возможно, он поврежден или имеет неподдерживаемый формат.');
      setIsLoading(false);
    }
  };

  return (
   <div className="container">
      <h2>Загрузите фотографию (JPEG, HEIC)</h2>
      <input type="file" accept="image/*,.heic,.heif" onChange={handleImageUpload} />

      {isLoading && <p style={{ marginTop: '15px' }}>Обработка файла...</p>}
      {error && <p style={{ color: 'red', marginTop: '15px' }}>{error}</p>}
      
      {imagePreview && (
        <div style={{ marginTop: '20px' }}>
          <img src={imagePreview} alt="Предпросмотр" style={{ maxWidth: '400px', maxHeight: '400px' }} />
        </div>
      )}

      {coordinates && (
        <div style={{ marginTop: '15px' }} className="coordinates">
          <h3>Координаты найдены:</h3>
          <p><strong>Широта:</strong> {coordinates.latitude}</p>
          <p><strong>Долгота:</strong> {coordinates.longitude}</p>
          <p>
            <a href={`https://www.google.com/maps/search/?api=1&query=${coordinates.latitude},${coordinates.longitude}`} target="_blank" rel="noopener noreferrer">
              Показать на Google Картах
            </a>
          </p>
        </div>
      )}
    </div>

  );
};

export default ImageUploader;
