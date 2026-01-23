export interface Link {
  icon: string;
  label: string;
  role?: string;
  to: string;
  enabled: boolean;
}

export const LINKS: Link[] = [
  {
    label:   'Documentation OpenApi',
    role:    'Développeur',
    to:      '/dev/openapi',
    icon:    'mdi:file-document-arrow-right-outline',
    enabled: process.env.NODE_ENV === 'development'
  },
  {
    label:   'Base de données',
    role:    'Éditeur',
    to:      '/editor/database',
    icon:    'mdi:database-edit-outline',
    enabled: true
  },
  {
    label:   'Clés API',
    role:    'Éditeur',
    to:      '/editor/api-keys',
    icon:    'mdi:key-variant',
    enabled: true
  },
  {
    label:   'Tâches',
    role:    'Administrateur',
    to:      '/admin/tasks',
    icon:    'mdi:update',
    enabled: false
  },
  {
    label:   'Paramètres',
    role:    'Administrateur',
    to:      '/admin/settings',
    icon:    'mdi:progress-wrench',
    enabled: false
  },
  {
    label:   'Conversion Distribuée',
    role:    'Contributeur',
    to:      '/contributor/distributed-conversion',
    icon:    'mdi:file-document-arrow-right-outline',
    enabled: true
  },
  {
    label:   'Programme',
    role:    'Visiteur',
    to:      '/schedule',
    icon:    'mdi:calendar-month-outline',
    enabled: true
  },
  {
    label:   'Salles de visionnage',
    role:    'Visiteur',
    to:      '/rooms',
    icon:    'mdi:cast-connected',
    enabled: true
  },
  {
    label:   'Collection',
    role:    'Utilisateur',
    to:      '/',
    icon:    'mdi:movie-search-outline',
    enabled: true
  }
];