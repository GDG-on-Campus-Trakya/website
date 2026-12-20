// Keep answers and scores in the browser. The downloaded card uses our local
// copy of the credited photo, so third-party hosts and CORS cannot break it.
export async function saveScore(quiz, score) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  const photo = new Image();
  photo.src = quiz.imageUrl;
  await photo.decode();
  const credit = quiz.imageCredit;
  const total = quiz.questions.length;

  ctx.fillStyle = '#1858ce';
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = '#f7f4ec';
  ctx.fillRect(60, 140, 960, 1610);
  ctx.textAlign = 'center';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('GDG on Campus Trakya', 540, 95);
  ctx.fillText(window.location.host + '/bilgi-testleri/' + quiz.slug, 540, 1840, 960);

  const scale = Math.min(888 / photo.naturalWidth, 670 / photo.naturalHeight);
  const w = photo.naturalWidth * scale;
  const h = photo.naturalHeight * scale;
  ctx.drawImage(photo, (1080 - w) / 2, 515 - h / 2, w, h);
  ctx.fillStyle = '#4a5160';
  ctx.font = '28px sans-serif';
  ctx.fillText(['Görsel', credit.author, credit.license].filter(Boolean).join(' · '), 540, 900, 870);
  ctx.font = 'bold 62px sans-serif';
  ctx.fillStyle = '#1c2130';
  const lines = [''];
  for (const word of quiz.title.split(' ')) {
    const next = (lines.at(-1) + ' ' + word).trim();
    if (ctx.measureText(next).width > 840) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  lines.forEach((line, i) => ctx.fillText(line, 540, 1070 + 76 * (i - (lines.length - 1) / 2), 850));
  ctx.font = 'bold 200px sans-serif';
  ctx.fillStyle = '#1858ce';
  ctx.fillText(score + '/' + total, 540, 1420);
  ctx.font = 'bold 48px sans-serif';
  ctx.fillStyle = '#1c2130';
  ctx.fillText('Sen kaç doğru yaparsın?', 540, 1600);

  const link = document.createElement('a');
  link.download = quiz.slug + '-' + score + '.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}
