// Translation helpers for French

export const translateStatus = (status) => {
  const translations = {
    to_do: 'À faire',
    in_progress: 'En cours',
    completed: 'Terminé',
    canceled: 'Annulé',
  };
  return translations[status] || status;
};

export const translatePriority = (priority) => {
  const translations = {
    high: 'Élevée',
    medium: 'Moyenne',
    low: 'Faible',
  };
  return translations[priority] || priority;
};

export const translateCategory = (category) => {
  const translations = {
    personal: 'Personnel',
    work: 'Travail',
    other: 'Autre',
  };
  return translations[category] || category;
};
