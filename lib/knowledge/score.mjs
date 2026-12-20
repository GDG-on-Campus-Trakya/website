export function countCorrect(questions, answers) {
  return questions.reduce((score, q, i) => score + Number(q.correct === answers[i]), 0);
}

export function verdict(score, total) {
  if (score === total) return 'Kusursuz tur!';
  if (score >= total * 0.8) return 'Ayrıntılar senden kaçmıyor!';
  if (score >= total * 0.5) return 'İyi gidiyorsun!';
  return 'Bir tur daha dene!';
}
